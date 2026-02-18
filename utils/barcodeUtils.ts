
export function validateIsbn(isbn: string): boolean {
  const cleanIsbn = isbn.replace(/[- ]/g, "");
  
  if (cleanIsbn.length === 10) {
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += (10 - i) * parseInt(cleanIsbn[i]);
    }
    let checksum = cleanIsbn[9].toUpperCase() === 'X' ? 10 : parseInt(cleanIsbn[9]);
    sum += checksum;
    return sum % 11 === 0;
  } else if (cleanIsbn.length === 13) {
    if (!cleanIsbn.startsWith("978") && !cleanIsbn.startsWith("979")) return false;
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(cleanIsbn[i]) * (i % 2 === 0 ? 1 : 3);
    }
    let checksum = parseInt(cleanIsbn[12]);
    return (10 - (sum % 10)) % 10 === checksum;
  }
  
  return false;
}

export function formatIsbn(isbn: string): string {
  const clean = isbn.replace(/[- ]/g, "");
  if (clean.length === 13) {
    return `${clean.slice(0, 3)}-${clean.slice(3, 4)}-${clean.slice(4, 8)}-${clean.slice(8, 12)}-${clean.slice(12)}`;
  }
  return clean;
}
