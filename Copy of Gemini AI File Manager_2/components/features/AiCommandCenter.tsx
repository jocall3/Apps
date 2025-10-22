import React, { useState, useCallback, useEffect } from 'react';
import { Type, FunctionDeclaration } from "@google/genai";
import { getInferenceFunction, CommandResponse, FEATURE_TAXONOMY, logError } from '../../services/index';
import { useAppStore } from '../../store/useAppStore';
import { CommandLineIcon } from '../