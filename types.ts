
export interface BookMetadata {
  title: string;
  author: string;
  publisher: string;
  publishedDate: string;
  description: string;
  sources?: { title: string; uri: string }[];
}

export interface BarcodeConfig {
  format: 'EAN13' | 'ISBN';
  width: number;
  height: number;
  displayValue: boolean;
  fontSize: number;
  margin: number;
  background: string;
  lineColor: string;
}

export interface GeneratedBarcode {
  id: string;
  isbn: string;
  timestamp: number;
  metadata?: BookMetadata;
  imageUrl: string;
}
