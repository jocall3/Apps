
/**
 * Saves a file to Google Drive.
 * @param accessToken The user's Google Drive OAuth 2.0 access token.
 * @param fileName The desired name for the file in Google Drive.
 * @param mimeType The MIME type of the file (e.g., 'text/plain', 'image/png').
 * @param content The file content. For text, a string. For images, a base64 data URL.
 */
export const saveToDrive = async (accessToken: string, fileName: string, mimeType: string, content: string): Promise<void> => {
    // Step 1: Create file metadata
    const metadata = {
        name: fileName,
        mimeType: mimeType,
    };

    const metadataResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(metadata),
    });

    if (!metadataResponse.ok) {
        const error = await metadataResponse.json();
        throw new Error(`Google Drive API error (metadata): ${error.error.message}`);
    }

    const file = await metadataResponse.json();
    const fileId = file.id;

    // Step 2: Upload file content
    let fileContent: Blob | string;
    if (mimeType.startsWith('image/') && content.startsWith('data:')) {
        const fetchResponse = await fetch(content);
        fileContent = await fetchResponse.blob();
    } else {
        fileContent = content;
    }
    
    const uploadResponse = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': mimeType,
        },
        body: fileContent,
    });

    if (!uploadResponse.ok) {
        const error = await uploadResponse.json();
        throw new Error(`Google Drive API error (upload): ${error.error.message}`);
    }
};
