import { handleCourseFilesReplace, handleOptions } from './_lib';

export async function OPTIONS(request: Request): Promise<Response> {
  return handleOptions(request);
}

export async function POST(request: Request): Promise<Response> {
  return handleCourseFilesReplace(request);
}

export async function PUT(request: Request): Promise<Response> {
  return handleCourseFilesReplace(request);
}
