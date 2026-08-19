import * as ImageManipulator from 'expo-image-manipulator';

export type CropArea = {
  originX: number;
  originY: number;
  width: number;
  height: number;
};

export type CornerPoints = {
  topLeft: { x: number; y: number };
  topRight: { x: number; y: number };
  bottomRight: { x: number; y: number };
  bottomLeft: { x: number; y: number };
};

/**
 * Rotates an image by 90 degrees clockwise.
 */
export async function rotateImage(uri: string, degrees = 90): Promise<string> {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ rotate: degrees }],
    { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG },
  );
  return result.uri;
}

/**
 * Crops an image based on a bounding box computed from corner points or explicit crop rectangle.
 */
export async function cropImage(
  uri: string,
  imageWidth: number,
  imageHeight: number,
  cropArea: CropArea,
): Promise<{ uri: string; width: number; height: number }> {
  // Ensure boundaries are clamped
  const originX = Math.max(0, Math.min(imageWidth - 10, Math.round(cropArea.originX)));
  const originY = Math.max(0, Math.min(imageHeight - 10, Math.round(cropArea.originY)));
  const width = Math.max(10, Math.min(imageWidth - originX, Math.round(cropArea.width)));
  const height = Math.max(10, Math.min(imageHeight - originY, Math.round(cropArea.height)));

  const result = await ImageManipulator.manipulateAsync(
    uri,
    [
      {
        crop: {
          originX,
          originY,
          width,
          height,
        },
      },
    ],
    { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG },
  );

  return {
    uri: result.uri,
    width: result.width,
    height: result.height,
  };
}

/**
 * Automatically calculates default document corner points based on viewport and aspect ratio.
 */
export function getDefaultCornerPoints(
  viewWidth: number,
  viewHeight: number,
  paddingPercent = 0.08,
): CornerPoints {
  const padX = viewWidth * paddingPercent;
  const padY = viewHeight * (paddingPercent * 1.5);

  return {
    topLeft: { x: padX, y: padY },
    topRight: { x: viewWidth - padX, y: padY },
    bottomRight: { x: viewWidth - padX, y: viewHeight - padY },
    bottomLeft: { x: padX, y: viewHeight - padY },
  };
}

/**
 * Converts 4 corner points into an axis-aligned bounding box for cropping.
 */
export function cornersToCropArea(
  corners: CornerPoints,
  displayedWidth: number,
  displayedHeight: number,
  originalWidth: number,
  originalHeight: number,
): CropArea {
  const scaleX = originalWidth / displayedWidth;
  const scaleY = originalHeight / displayedHeight;

  const minX = Math.min(corners.topLeft.x, corners.bottomLeft.x);
  const maxX = Math.max(corners.topRight.x, corners.bottomRight.x);
  const minY = Math.min(corners.topLeft.y, corners.topRight.y);
  const maxY = Math.max(corners.bottomLeft.y, corners.bottomRight.y);

  return {
    originX: minX * scaleX,
    originY: minY * scaleY,
    width: (maxX - minX) * scaleX,
    height: (maxY - minY) * scaleY,
  };
}
