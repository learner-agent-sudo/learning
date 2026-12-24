'use client';

import { createContext, useContext } from 'react';
import type { StepsApi } from '@/lib/steps';

// The volume's reading record, for sections marked as read outside the step reader.
const Ctx = createContext<StepsApi | null>(null);
export const StepsProvider = Ctx.Provider;
export const useStepsApi = () => useContext(Ctx);
