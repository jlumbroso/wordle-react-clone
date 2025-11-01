// allows import of .txt files in TypeScript
declare module "*.txt" {
    const content: string;
    export default content;
}
