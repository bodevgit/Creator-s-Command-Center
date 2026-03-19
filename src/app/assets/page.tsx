'use client';

import { useState, useEffect, useCallback } from "react";
import { useDropzone } from 'react-dropzone';
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  Image as ImageIcon, 
  Code, 
  MoreVertical, 
  Download, 
  Copy, 
  Trash2,
  Tag,
  Clock,
  LayoutGrid,
  List,
  Loader2,
  UploadCloud
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

type Asset = {
  id: string;
  name: string;
  type: 'Code' | 'Image' | 'Document' | 'Other';
  size: string | null;
  file_url: string | null;
  tags: string[] | null;
  created_at: string;
};

const iconMap: { [key: string]: React.ElementType } = {
  Code,
  Image: ImageIcon,
  Document: FileText,
  Other: FileText,
};

const colorMap: { [key: string]: string } = {
  Code: "text-blue-500 bg-blue-500/10",
  Image: "text-purple-500 bg-purple-500/10",
  Document: "text-orange-500 bg-orange-500/10",
  Other: "text-gray-500 bg-gray-500/10",
};

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('assets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching assets:', error);
    } else {
      setAssets(data as Asset[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('assets')
      .upload(fileName, file);

    if (uploadError) {
      if (uploadError.message === "Bucket not found") {
        alert("The 'assets' bucket was not found. Please make sure to create it in your Supabase Dashboard and set it to 'Public'.");
      } else {
        console.error('Upload error:', uploadError);
        alert(`Upload failed: ${uploadError.message}`);
      }
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from('assets').getPublicUrl(fileName);

    const assetType = file.type.startsWith('image') ? 'Image' : file.type === 'application/pdf' ? 'Document' : 'Other';

    const { error: dbError } = await supabase.from('assets').insert({
      user_id: user.id,
      name: file.name,
      type: assetType,
      size: `${(file.size / 1024).toFixed(2)} KB`,
      file_url: publicUrl,
    });

    if (dbError) {
      console.error('DB insert error:', dbError);
    } else {
      fetchAssets(); // Re-fetch assets to show the new one
    }
  }, [fetchAssets]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Asset Library</h1>
          <p className="text-muted-foreground mt-1">
            Store and manage all your code, images, and documents in one place.
          </p>
        </div>
        <button {...getRootProps()} className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          <input {...getInputProps()} />
          <Plus className="h-4 w-4" />
          Upload Asset
        </button>
      </header>

      {/* Search & Filters */}
      {/* ... same as before ... */}

      {/* Asset Grid/List */}
      {loading ? (
        <div className="col-span-full flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => {
            const Icon = iconMap[asset.type] || FileText;
            const color = colorMap[asset.type] || colorMap.Other;
            return (
              <div key={asset.id} className="group relative flex flex-col rounded-xl border bg-card p-4 shadow-sm transition-all hover:border-primary/30">
                <div className="flex items-start justify-between mb-4">
                  <div className={cn("h-12 w-12 rounded-lg flex items-center justify-center", color)}>
                    <Icon className="h-6 w-6" />
                  </div>
                  {/* ... action buttons ... */}
                </div>
                <div>
                  <h3 className="font-bold text-base truncate">{asset.name}</h3>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1.5">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {new Date(asset.created_at).toLocaleDateString()}
                    </span>
                    <span>•</span>
                    <span>{asset.size}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t">
                  {asset.tags?.map((tag) => (
                    <span key={tag} className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded uppercase tracking-wider">
                      <Tag className="h-2.5 w-2.5" /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
          
          {/* Upload Placeholder */}
          <div {...getRootProps()} className={cn("flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors cursor-pointer", isDragActive ? "border-primary bg-primary/10" : "border-muted-foreground/20 hover:border-primary/50 hover:bg-primary/5 group")}>
            <input {...getInputProps()} />
            <UploadCloud className="h-8 w-8 text-muted-foreground group-hover:text-primary mb-2" />
            <p className="font-semibold text-sm">Drag & drop files here</p>
            <p className="text-xs text-muted-foreground mt-1">Or click to upload</p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border bg-card overflow-hidden">
          {/* ... List view implementation ... */}
        </div>
      )}
    </div>
  );
}
