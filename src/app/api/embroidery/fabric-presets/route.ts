import { respData, respErr } from "@/lib/resp";
import { getSystemFabricPresets } from "@/models/embroidery";

export async function GET() {
  try {
    const presets = await getSystemFabricPresets();
    
    // Parse JSON fields
    const parsedPresets = presets.map(preset => ({
      ...preset,
      underlay_settings: preset.underlay_settings ? JSON.parse(preset.underlay_settings) : null,
      parameters: preset.parameters ? JSON.parse(preset.parameters) : null,
    }));

    return respData(parsedPresets);

  } catch (error) {
    console.error("Error getting fabric presets:", error);
    return respErr("Failed to get fabric presets");
  }
}