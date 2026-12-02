import { handleCourseFilesDownload, handleOptions } from './_lib';

export async function OPTIONS(request: Request): Promise<Response> {
  return handleOptions(request);
}

export async function GET(request: Request): Promise<Response> {
  return handleCourseFilesDownload(request);
}

export async function POST(request: Request): Promise<Response> {
  return handleCourseFilesDownload(request);
}
