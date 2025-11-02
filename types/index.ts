
export interface Gallery {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  event_date: string | null;
  cover_image_url: string | null;
  is_published: boolean;
  created_at: string;
}

export interface Photo {
  id: string;
  gallery_id: string;
  image_url: string;
  caption: string | null;
  order_index: number;
  created_at: string;
}
