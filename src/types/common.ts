export enum IncreasedType {
  up,
  down,
  equal,
}

export interface Env {
  envType: 'online' | 'uat' | 'test' | 'dev'
}

export enum EnvName {
  test = 'test',
  uat = 'uat',
  prod = 'prod',
}
