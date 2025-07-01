import { NativeModules } from "react-native";

export function requestRadioCategory() {
    return NativeModules.Http.get({url: `api/v2/browse/radio-categories`})
}

export function requestCategoryRadios(category_id: string, page_no: number = 1) {
    return NativeModules.Http.get({url: `api/v2/radio-categories/${category_id}/radios?page_no=${page_no}`})
}