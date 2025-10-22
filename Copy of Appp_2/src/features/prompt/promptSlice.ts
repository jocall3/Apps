import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { GoogleGenAI } from '@google/genai';

interface PromptState {
  response: string;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: PromptState = {
  response: '',
  status: 'idle',
  error: null,
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchStreamedResponse = createAsyncThunk<void, string, { dispatch: AppDispatch }>(
  'prompt/fetchStreamedResponse',
  async (prompt, { dispatch }) => {
    dispatch(streamLoading());
    dispatch(clearResponse());
    try {
      const response = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      for await (const chunk of response) {
        dispatch(appendResponse(chunk.text));
      }
      dispatch(streamSucceeded());
    } catch (error) {
       if (error instanceof Error) {
        dispatch(streamFailed(error.message));
      } else {
        dispatch(streamFailed('An unknown error occurred'));
      }
    }
  }
);


export const promptSlice = createSlice({
  name: 'prompt',
  initialState,
  reducers: {
    clearResponse: (state) => {
      state.response = '';
    },
    appendResponse: (state, action: PayloadAction<string>) => {
      state.response += action.payload;
    },
    streamLoading: (state) => {
        state.status = 'loading';
    },
    streamSucceeded: (state) => {
        state.status = 'succeeded';
    },
    streamFailed: (state, action: PayloadAction<string>) => {
        state.status = 'failed';
        state.error = action.payload;
    }
  },
   extraReducers: (builder) => {
    builder
      .addCase(fetchStreamedResponse.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStreamedResponse.fulfilled, (state) => {
        state.status = 'succeeded';
      })
      .addCase(fetchStreamedResponse.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Something went wrong';
      });
  }
});

export const { clearResponse, appendResponse, streamLoading, streamSucceeded, streamFailed } = promptSlice.actions;

export default promptSlice.reducer;

// Define AppDispatch type here or import from store
type AppDispatch = (action: any) => any;
