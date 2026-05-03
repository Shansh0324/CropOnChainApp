import { Request, Response } from "express";
import { getCropPrices } from "./cropPrices.service";
import { getProfileService } from "../user/user.service";

export async function getCropPricesHandler(req: Request, res: Response) {
  try {
    const crop = (req.query.crop as string) || "Wheat";

    // Validate crop name
    if (!/^[a-zA-Z\s]+$/.test(crop)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop name. Only letters and spaces are allowed.",
      });
    }

    let userState: string | undefined;
    let userDistrict: string | undefined;

    if (req.user) {
      try {
        const profile = await getProfileService(req.user.userId);
        if (profile.location?.address) {
          const parts = profile.location.address.split(",").map((p: string) => p.trim());
          // Address format from reverse geocode: "..., City, State, Country"
          // Parse from the END — last = country, second-to-last = state, third-to-last = city/district
          if (parts.length >= 3) {
            userState = parts[parts.length - 2]; 
            userDistrict = parts[parts.length - 3]; 
          } else if (parts.length === 2) {
            // "City, State" or "State, Country"
            userState = parts[1];
            userDistrict = parts[0];
          } else if (parts.length === 1) {
            userState = parts[0];
          }
          console.log(`[CropPrices] Parsed location — state: "${userState}", district: "${userDistrict}"`);
        }
      } catch (err) {
        console.error("[CropPrices] Failed to fetch user profile for location:", err);
      }
    }

    const data = await getCropPrices(crop, userState, userDistrict);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("[CropPrices] Error:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch crop prices.",
    });
  }
}
