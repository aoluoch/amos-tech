export type MessageStatus = "new" | "read" | "archived";
export type FormInboxKind = "contact" | "quote";

export type ContactMessageInput = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export type QuoteRequestInput = {
  name: string;
  email: string;
  phone: string;
  company: string;
  services: string[];
  project_type: string;
  timeline: string;
  contact_method: string;
  existing_url: string;
  project_description: string;
  desired_features: string;
  additional_info: string;
};

type StoredMessage = { id: string; created_at: string; status: MessageStatus };
export type ContactMessage = StoredMessage & ContactMessageInput;
export type QuoteRequest = StoredMessage & QuoteRequestInput;
