import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';
type ParamValue = string | number | boolean | { [key: string]: ParamValue };
export interface Spec extends TurboModule {
  click(params: { [key: string]:  ParamValue }): Promise<boolean>;
  pageView(params: { [key: string]:  ParamValue}): Promise<boolean>;
  event(params: { [key: string]:  ParamValue }): Promise<boolean>;
  clickButton(params: { [key: string]:  ParamValue }): Promise<boolean>;
  pageExist(params: { [key: string]:  ParamValue }): Promise<boolean>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeTrace'); 