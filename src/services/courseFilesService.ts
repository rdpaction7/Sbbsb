import { auth } from '@/src/lib/firebase';
import { getPrivateCourseConfig, isConfiguredValue } from '@/src/lib/appConfig';

export type CoursePrivateFileKind = 'zip' | 'pdf' | 'video' | 'audio' | 'document' | 'image';

export interface CoursePrivateFileSummary {
  id: number;
  name: string;
  displayName: string;
  size: number;
  contentType: string;
  kind: CoursePrivateFileKind;
  createdAt: string;
  updatedAt: string;
  releaseTag: string;
}

export interface CourseStorageStatusResponse {
  ok: boolean;
  tokenConfigured: boolean;
  privateRepoConfigured: boolean;
  ready: boolean;
  githubOwner: string;
  thumbnailsRepo: string;
  privateCourseRepo: string | null;
}

export interface CourseFilesListResponse {
  ok: boolean;
  configured: boolean;
  courseId: string;
  canManage: boolean;
  canDownload: boolean;
  hasPurchased: boolean;
  locked: boolean;
  fileCount: number;
  files: CoursePrivateFileSummary[];
}

export interface CourseDownloadAuthResponse {
  ok: true;
  downloadUrl?: string;
  blobUrl?: string;
  filename: string;
  contentType: string;
  size: number;
}

export class CourseFilesApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, message: string, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function toAsciiHeader(value: string): string {
  return value.replace(/[^\x20-\x7E]/g, '').trim();
}

function getCourseFilesUrl(endpointPath: string): string {
  const cfg = getPrivateCourseConfig();
  if (isConfiguredValue(cfg.vercelApiBaseUrl)) {
    const base = cfg.vercelApiBaseUrl.trim().replace(/\/+$/, '');
    if (/^https?:\/\//i.test(base)) {
      return `${base}${endpointPath}`;
    }
  }
  return endpointPath;
}

async function getFirebaseAuthToken(forceRefresh = false): Promise<string> {
  const user = auth?.currentUser;
  if (!user) {
    throw new CourseFilesApiError(401, 'Please sign in with your KnackBit account first.', 'UNAUTHENTICATED');
  }
  let token = await user.getIdToken(forceRefresh);
  if (!forceRefresh && user.emailVerified) {
    try {
      const tokenRes = await user.getIdTokenResult();
      if (!tokenRes.claims.email_verified) {
        token = await user.getIdToken(true);
      }
    } catch {
      // Keep existing token if claim check fails
    }
  }
  return token;
}

async function parseErrorResponse(res: Response, fallback: string): Promise<CourseFilesApiError> {
  if (res.status === 413) {
    return new CourseFilesApiError(
      413,
      'File exceeds the 4.5 MB Vercel serverless upload limit. Please compress the file or upload in smaller ZIP parts.',
      'PAYLOAD_TOO_LARGE'
    );
  }
  try {
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('application/json')) {
      const data = (await res.json()) as { error?: string };
      const msg = data.error || fallback;
      const code = res.status === 503 ? 'STORAGE_NOT_CONFIGURED' : 'API_ERROR';
      return new CourseFilesApiError(res.status, msg, code);
    }
  } catch {
    // Fallback to status text
  }
  return new CourseFilesApiError(res.status, fallback, res.status === 503 ? 'STORAGE_NOT_CONFIGURED' : 'API_ERROR');
}

export async function getPrivateCourseStorageStatus(): Promise<CourseStorageStatusResponse> {
  const token = await getFirebaseAuthToken();
  const res = await fetch(getCourseFilesUrl('/api/course-files/status'), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw await parseErrorResponse(res, 'Failed to check private course storage status.');
  }
  return (await res.json()) as CourseStorageStatusResponse;
}

export async function listPrivateCourseFiles(courseId: string): Promise<CourseFilesListResponse> {
  const token = await getFirebaseAuthToken();
  const res = await fetch(getCourseFilesUrl(`/api/course-files/list?courseId=${encodeURIComponent(courseId)}`), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw await parseErrorResponse(res, 'Unable to load course files.');
  }
  return (await res.json()) as CourseFilesListResponse;
}

function sendXhrBinary(params: {
  url: string;
  method: 'POST' | 'PUT';
  token: string;
  file: File;
  headers: Record<string, string>;
  onProgress?: (pct: number) => void;
}): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    let timer: ReturnType<typeof setInterval> | null = null;
    let pct = 4;
    params.onProgress?.(pct);

    const stopTimer = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    xhr.open(params.method, params.url);
    xhr.setRequestHeader('Authorization', `Bearer ${toAsciiHeader(params.token)}`);
    xhr.setRequestHeader('Content-Type', toAsciiHeader(params.file.type || '') || 'application/octet-stream');
    for (const [k, v] of Object.entries(params.headers)) {
      xhr.setRequestHeader(k, v);
    }

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && evt.total > 0) {
        pct = Math.max(5, Math.min(86, Math.round((evt.loaded / evt.total) * 86)));
        params.onProgress?.(pct);
        if (evt.loaded >= evt.total && !timer) {
          timer = setInterval(() => {
            pct = Math.min(96, pct + 2);
            params.onProgress?.(pct);
          }, 350);
        }
      }
    };

    xhr.onload = () => {
      stopTimer();
      if (xhr.status === 413) {
        reject(
          new CourseFilesApiError(
            413,
            'File exceeds the 4.5 MB Vercel serverless upload limit. Please compress or split files under 4.5 MB.',
            'PAYLOAD_TOO_LARGE'
          )
        );
        return;
      }
      try {
        const json = JSON.parse(xhr.responseText || '{}') as Record<string, unknown> & { error?: string };
        if (xhr.status >= 200 && xhr.status < 300) {
          params.onProgress?.(100);
          resolve(json);
        } else {
          const code = xhr.status === 503 ? 'STORAGE_NOT_CONFIGURED' : 'API_ERROR';
          reject(new CourseFilesApiError(xhr.status, json.error || `Upload failed (${xhr.status}).`, code));
        }
      } catch {
        reject(new CourseFilesApiError(xhr.status || 500, `Unexpected server response (${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      stopTimer();
      reject(new CourseFilesApiError(0, 'Network error while transferring course file.'));
    };

    xhr.send(params.file);
  });
}

export async function uploadPrivateCourseFile(
  courseId: string,
  file: File,
  courseTitle = '',
  onProgress?: (pct: number) => void
): Promise<CoursePrivateFileSummary> {
  const token = await getFirebaseAuthToken();
  const data = await sendXhrBinary({
    url: getCourseFilesUrl('/api/course-files/upload'),
    method: 'POST',
    token,
    file,
    headers: {
      'x-course-id': toAsciiHeader(courseId),
      'x-file-name': encodeURIComponent(file.name || `course_file_${Date.now()}.bin`),
      'x-course-title': encodeURIComponent((courseTitle || '').slice(0, 80)),
    },
    onProgress,
  });
  return data.file as CoursePrivateFileSummary;
}

export async function replacePrivateCourseFile(
  courseId: string,
  assetId: number | string,
  file: File,
  onProgress?: (pct: number) => void
): Promise<CoursePrivateFileSummary> {
  const token = await getFirebaseAuthToken();
  const data = await sendXhrBinary({
    url: getCourseFilesUrl('/api/course-files/replace'),
    method: 'POST',
    token,
    file,
    headers: {
      'x-course-id': toAsciiHeader(courseId),
      'x-asset-id': toAsciiHeader(String(assetId)),
      'x-file-name': encodeURIComponent(file.name || `course_file_${Date.now()}.bin`),
    },
    onProgress,
  });
  return data.file as CoursePrivateFileSummary;
}

export async function deletePrivateCourseFile(courseId: string, assetId: number | string): Promise<void> {
  const token = await getFirebaseAuthToken();
  const res = await fetch(
    getCourseFilesUrl(`/api/course-files/delete?courseId=${encodeURIComponent(courseId)}&assetId=${encodeURIComponent(String(assetId))}`),
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  if (!res.ok) {
    throw await parseErrorResponse(res, 'Failed to delete course file.');
  }
}

export async function authorizeCourseFileDownload(
  courseId: string,
  assetId: number | string,
  mode: 'signed' | 'stream' = 'signed',
  disposition: 'attachment' | 'inline' = 'attachment'
): Promise<CourseDownloadAuthResponse> {
  const token = await getFirebaseAuthToken();
  const endpoint = getCourseFilesUrl(
    `/api/course-files/download?courseId=${encodeURIComponent(courseId)}&assetId=${encodeURIComponent(
      String(assetId)
    )}&mode=${mode}&disposition=${disposition}`
  );

  const res = await fetch(endpoint, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw await parseErrorResponse(res, 'Not authorized to download this course file.');
  }

  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (mode === 'signed' && ct.includes('application/json')) {
    return (await res.json()) as CourseDownloadAuthResponse;
  }

  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const cd = res.headers.get('content-disposition') || '';
  const match = cd.match(/filename="?([^"]+)"?/i);
  return {
    ok: true,
    blobUrl,
    filename: match?.[1] || 'course_file',
    contentType: ct || 'application/octet-stream',
    size: blob.size,
  };
}

export async function uploadThumbnailToSkillswpa(
  courseId: string,
  file: File,
  onProgress?: (pct: number) => void
): Promise<{ url: string; filename: string }> {
  const token = await getFirebaseAuthToken();
  const data = await sendXhrBinary({
    url: getCourseFilesUrl('/api/course-files/thumbnail'),
    method: 'POST',
    token,
    file,
    headers: {
      'x-course-id': toAsciiHeader(courseId),
      'x-file-name': encodeURIComponent(file.name || `cover_${Date.now()}.png`),
    },
    onProgress,
  });
  return {
    url: String(data.url || ''),
    filename: String(data.filename || file.name),
  };
}
