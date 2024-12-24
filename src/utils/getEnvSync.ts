import rnEnv from './rnEnv'

const getDomainEnvSync = (test: string, uat: string, prod: string) => {
  if (rnEnv.isOnline()) {
    return prod
  }
  if (rnEnv.isTest()) {
    return test
  }

  if (rnEnv.isUAT()) {
    return uat
  }

  return prod
}

export default getDomainEnvSync
