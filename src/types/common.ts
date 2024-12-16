export enum IncreasedType {
  up,
  down,
  equal,
}

export interface Env {
  envType: 'online' | 'uat' | 'test' | 'dev'
}
