import { z } from 'zod';

export function validatedArgs<Schemas extends readonly [z.ZodTypeAny, ...z.ZodTypeAny[]]>(...schemas: Schemas) {
  return function <TResult>(fn: (...args: { [K in keyof Schemas]: z.infer<Schemas[K]> }) => TResult | Promise<TResult>) {
    return (...rawArgs: unknown[]): TResult | Promise<TResult> => {
      const parsedArgs = schemas.map((schema, i) => schema.parse(rawArgs[i])) as {
        [K in keyof Schemas]: z.infer<Schemas[K]>;
      };
      return fn(...parsedArgs);
    };
  };
}
