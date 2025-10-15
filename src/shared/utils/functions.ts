export const strEnum = <T extends string>(o: readonly T[]): { [K in T]: K } => {
    return o.reduce((res, key) => {
      res[key] = key;
      return res;
    }, Object.create(null));
  };
  