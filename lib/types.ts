// DB 테이블에 대응하는 타입 정의 (PRD 5. 데이터 모델)

export type ContentType = "video" | "article";
export type PublishStatus = "draft" | "published";

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  cta_text: string | null;
  cta_link: string | null;
  image_path: string | null;
  video_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string | null;
  description: string | null;
  image_path: string | null;
  sort_order: number;
  updated_at: string;
}

export interface Content {
  id: string;
  type: ContentType;
  title: string;
  summary: string | null;
  body: string | null;
  thumbnail_path: string | null;
  video_url: string | null;
  is_pinned: boolean;
  status: PublishStatus;
  published_at: string | null;
  created_at: string;
}

export interface Notice {
  id: string;
  title: string;
  body: string | null;
  status: PublishStatus;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export interface Admin {
  email: string;
  created_at: string;
}
