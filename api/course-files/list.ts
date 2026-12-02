import { handleCourseFilesList, handleOptions } from './_lib';

export async function OPTIONS(request: Request): Promise<Response> {
  return handleOptions(request);
}

export async function GET(request: Request): Promise<Response> {
  return handleCourseFilesList(request);
}
