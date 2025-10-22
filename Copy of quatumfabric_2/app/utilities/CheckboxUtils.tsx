export const isChecked = (value: boolean[]): boolean => {
  const { length } = value;
  const checked = length > 0 ? value[length - 1] : false;
  return checked;
};
