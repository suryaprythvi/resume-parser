declare module "word-extractor" {
  class WordExtractor {
    extract(buffer: Buffer): Promise<any>;
  }
  export default WordExtractor;
}
