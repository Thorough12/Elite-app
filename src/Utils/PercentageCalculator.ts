import { useWindowDimensions } from "react-native"

const dHeight = 852
const dWidth = 393


export const getHeightPercentage = (viewHeight: number, height: number): number => {

    const percentage = (viewHeight / dHeight) * 100


    const actualHeight = (percentage * height) / 100

    return actualHeight;

}

export const getWidthPercentage = (viewWidth: number, width: number): number => {

    const percentage = (viewWidth / dWidth) * 100


    const actualWidth = (percentage * width) / 100

    return actualWidth;

}