import AsyncStorage from '@react-native-async-storage/async-storage'
import { popItemType, popLocalItemType } from "../types/popItemType";

export const POP_ITEM_KEY = 'pop_item_key'


export const getCurrentItem = (id: number) => {
    return AsyncStorage.getItem(`${POP_ITEM_KEY}_${id}`)
}

export const setCurrentItem = (item: popItemType) => {
    const localItem: popLocalItemType = { id: item.id, lastShowTime: Date.now(), dailyShowCount: 1 }
    AsyncStorage.setItem(`${POP_ITEM_KEY}_${item.id}`, JSON.stringify(localItem))
}

export const updateCurrentItem = async (item: popItemType) => {
    const res = await getCurrentItem(item.id)
    const parseRes = res && JSON.parse(res)
    const localItem: popLocalItemType = { id: parseRes.id, lastShowTime: Date.now(), dailyShowCount: parseRes.dailyShowCount + 1 }
    AsyncStorage.setItem(`${POP_ITEM_KEY}_${item.id}`, JSON.stringify(localItem))
}

export const resetCurrentItem = (item: popItemType) => {
    const localItem: popLocalItemType = { id: item.id, lastShowTime: Date.now(), dailyShowCount: 1 }
    AsyncStorage.setItem(`${POP_ITEM_KEY}_${item.id}`, JSON.stringify(localItem))
}

export const checkCurrentItem = async (item: any) => {
    const res = await getCurrentItem(item.id)
    if (!res) {
        setCurrentItem(item)
        return true
    }
    const parseRes = JSON.parse(res)
    if (isSameDay(parseRes.lastShowTime, Date.now())) {
        if (parseRes.dailyShowCount <= item.daily_max_count && (parseRes.lastShowTime + item.interval_duration * 1000) < Date.now()) {
            updateCurrentItem(item)
            return true
        } else {
            return false
        }
    } else {
        resetCurrentItem(item)
        return true
    }
}


const isSameDay = (timestamp1: number, timestamp2: number) => {
    const date1 = new Date(timestamp1);
    const date2 = new Date(timestamp2);
    return date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate();
}

