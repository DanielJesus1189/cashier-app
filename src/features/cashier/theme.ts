export const colors = {
  background: '#a8a8a8',
  surface: '#ffffff',
  text: '#18222c',
  muted: '#303b47',
  divider: '#707070',
  controlBorder: '#4f5964',
  controlSurface: '#e9e9e9',
  accent: '#163b6b',
  selected: '#c9c9c9',
  pressed: '#bdbdbd',
  product: '#eeeeee',
  productBorder: '#808080',
  disabledSurface: '#ebebeb',
  disabledText: '#424d59',
  primary: '#2059a5',
  primaryPressed: '#17457e',
  onPrimary: '#ffffff',
  backdrop: '#18222c66',
};

const categoryColors = [
  { fill: '#ffc86a', border: '#7d4a09', pressed: '#f4af40', button: { fill: '#a64700', pressed: '#833800' } },
  { fill: '#67dfce', border: '#205f59', pressed: '#45c6b3', button: { fill: '#007267', pressed: '#00574f' } },
  { fill: '#c9a7ff', border: '#604184', pressed: '#b38af0', button: { fill: '#713bb2', pressed: '#55278d' } },
  { fill: '#a7d6ff', border: '#2c527a', pressed: '#84c1f3', button: { fill: '#205ca8', pressed: '#18457e' } },
  { fill: '#f6acca', border: '#853c65', pressed: '#ee90b8', button: { fill: '#a33267', pressed: '#80214f' } },
  { fill: '#c9e68c', border: '#526b28', pressed: '#b4d86c', button: { fill: '#4d6712', pressed: '#384c0b' } },
];

export function getCategoryColors(categoryId: string) {
  return categoryColors[(Number(categoryId) - 1) % categoryColors.length];
}
