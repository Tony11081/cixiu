"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Download, Eye, FileImage, Info } from "lucide-react";

interface ConversionResult {
  id: string;
  filename: string;
  format: string;
  size: number;
  downloadUrl: string;
  previewUrl?: string;
  metadata?: {
    stitchCount?: number;
    colorCount?: number;
    width?: number;
    height?: number;
  };
}

interface ResultsViewerProps {
  results: ConversionResult[];
  onDownload: (result: ConversionResult) => void;
  onPreview?: (result: ConversionResult) => void;
}

export default function ResultsViewer({ results, onDownload, onPreview }: ResultsViewerProps) {
  const t = useTranslations("converter");

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Conversion Results</h3>
        <Badge variant="secondary">{results.length} file(s)</Badge>
      </div>
      
      {results.map((result) => (
        <Card key={result.id}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileImage className="h-4 w-4" />
              {result.filename}
              <Badge variant="outline" className="ml-auto">
                {result.format.toUpperCase()}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.metadata && (
              <div className="grid grid-cols-2 gap-4 text-sm">
                {result.metadata.stitchCount && (
                  <div>
                    <span className="text-muted-foreground">Stitches:</span>
                    <span className="ml-2 font-medium">{result.metadata.stitchCount.toLocaleString()}</span>
                  </div>
                )}
                {result.metadata.colorCount && (
                  <div>
                    <span className="text-muted-foreground">Colors:</span>
                    <span className="ml-2 font-medium">{result.metadata.colorCount}</span>
                  </div>
                )}
                {result.metadata.width && result.metadata.height && (
                  <div>
                    <span className="text-muted-foreground">Dimensions:</span>
                    <span className="ml-2 font-medium">
                      {result.metadata.width} × {result.metadata.height}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground">Size:</span>
                  <span className="ml-2 font-medium">{formatFileSize(result.size)}</span>
                </div>
              </div>
            )}
            
            <Separator />
            
            <div className="flex gap-2">
              <Button onClick={() => onDownload(result)} className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              {onPreview && result.previewUrl && (
                <Button variant="outline" onClick={() => onPreview(result)}>
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}