import { NextResponse } from 'next/server';
import type { ZodSchema } from 'zod';

type ValidateSuccess<T> = { success: true; data: T };
type ValidateFailure = { success: false; response: NextResponse };

export function validate<T>(
  schema: ZodSchema<T>,
  data: unknown
): ValidateSuccess<T> | ValidateFailure {
  const result = schema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      response: NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: result.error.errors[0].message,
          },
        },
        { status: 400 }
      ),
    };
  }
  return { success: true, data: result.data };
}
