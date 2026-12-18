export const yuan = (n: number) => '¥' + Math.round(n).toLocaleString('en-US')
export const signed = (n: number) => (n > 0 ? '+' : '') + yuan(n)
