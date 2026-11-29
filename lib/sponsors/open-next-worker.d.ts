declare module '*/.open-next/worker.js' {
  const worker: Required<Pick<ExportedHandler<CloudflareEnv>, 'fetch'>>;
  export default worker;
}
