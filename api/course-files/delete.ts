import { handleCourseFilesDelete, handleOptions } from './_lib';

export async function OPTIONS(request: Request): Promise<Response> {
  return handleOptions(request);
}

export async function DELETE(request: Request): Promise<Response> {
  return handleCourseFilesDelete(request);
}

export async function POST(request: Request): Promise<Response> {
  return handleCourseFilesDelete(request);
}
