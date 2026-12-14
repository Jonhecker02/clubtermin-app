"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { queryKeys } from "./keys";
import type { DescriptionTemplate } from "@/types/database";

// Saved description snippets, shared between all admins.
export function useDescriptionTemplates() {
  return useQuery({
    queryKey: queryKeys.descriptionTemplates,
    queryFn: async (): Promise<DescriptionTemplate[]> => {
      const supabase = createClient();
      const { data, error } = await supabase.from("description_templates").select("*").order("title");
      if (error) throw error;
      return data;
    },
    // Admin-only data; a missing table (migration not run yet) just means "no templates".
    retry: false,
  });
}

export function useSaveDescriptionTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { title: string; body: string }) => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("description_templates")
        .insert({ title: input.title.trim(), body: input.body.trim(), created_by: user?.id ?? null });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.descriptionTemplates }),
  });
}

export function useDeleteDescriptionTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("description_templates").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.descriptionTemplates }),
  });
}
