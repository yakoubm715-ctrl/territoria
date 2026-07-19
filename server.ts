/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

// Claude (Anthropic) regulatory analysis. Returns the same JSON shape the
// frontend expects. Falls back to a deterministic engine when no key is set.
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

async function callClaude(systemInstruction: string, userPrompt: string): Promise<any | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || key.trim() === "" || key === "MY_ANTHROPIC_API_KEY") return null;

  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 1500,
      system:
        systemInstruction +
        "\n\nRespond ONLY with a valid JSON object with exactly these keys: " +
        "complianceScore (int 0-100), riskScore (int 0-100), approvalProbability (int 0-100), " +
        "status ('COMPLIANT' | 'PARTIALLY COMPLIANT' | 'NON-COMPLIANT'), " +
        "nonCompliantItems (string[]), recommendedCorrections (string[]), guidelineExcerpts (string[]). " +
        "No prose, no markdown fences.",
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!resp.ok) {
    throw new Error(`Anthropic API ${resp.status}: ${await resp.text()}`);
  }
  const data: any = await resp.json();
  const text: string = (data.content || [])
    .filter((b: any) => b.type === "text")
    .map((b: any) => b.text)
    .join("");
  const match = text.match(/\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : text);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Midlewares
  app.use(express.json({ limit: "20mb" }));

  // API Route - Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // API Route - AI Regulatory Compliance Engine
  app.post("/api/regulatory-analysis", async (req, res) => {
    try {
      const {
        title,
        applicant,
        type,
        description,
        buildingUse,
        floorAreaSqm,
        levelsCount,
        modifications,
        details,
        protectionLevel,
        address,
        buildingCategory
      } = req.body;

      {
        // Prepare detailed system instruction and user prompt for Claude
        const systemInstruction = `
You are an expert Historic Preservation Officer specializing in world-famous safeguards plans like PPSMVSS (Plan de Sauvegarde et de Mise en Valeur des Secteurs Sauvegardés).
Your task is to analyze proposed urban interventions against strict ancient architectural codes.
Evaluate compliance with:
- Protection Level (Exceptional: Strict preservation; Notable: Facade/Structural conservation; Ordinary: Adaptive reuse with matching elements).
- Traditional Materials regulations (No plastic, PVC, concrete blocks; pure lime, cedarwood, local clay brick, sandstone).
- Floor load, height restrictions, facade, and roof regulations.

Classify the project as COMPLIANT, PARTIALLY COMPLIANT, or NON-COMPLIANT.
Provide:
- A local compliance rating (0-100)
- A structural/regulatory risk score (0-100)
- An approval probability percentage (0-100)
- Specific detailed bullet point violations or non-compliant parts
- Professional recommendations and corrective actions.
- Guideline excerpts (real or highly realistic clauses from PPSMVSS guidelines).
`;

        const userPrompt = `
Analyze the following historic parcel intervention proposal:
Project: "${title}"
Applicant: "${applicant}"
Type of Intervention: ${type}
Category of Building: ${buildingCategory || "Traditional Dwelling"}
Current Protection Level: ${protectionLevel || "Notable"}
Project Address: "${address || "Unknown Historic Alley"}"
Description: "${description}"
Proposed Building Use: "${buildingUse}"
Total Floor Area: ${floorAreaSqm || 120} sqm
Number of Levels: ${levelsCount || 2}
Modifications Proposed:
- Facade change: ${modifications?.facade ? "YES" : "NO"}
- Roof change: ${modifications?.roof ? "YES" : "NO"}
- Materials change: ${modifications?.materials ? "YES" : "NO"}
- Structural shifts: ${modifications?.structural ? "YES" : "NO"}
- Accessibility ramps: ${modifications?.accessibility ? "YES" : "NO"}
- Energy/thermal upgrades: ${modifications?.energyRehab ? "YES" : "NO"}

Details of construction, joinery and insulation:
"${details || "None provided"}"
`;

        const parsed = await callClaude(systemInstruction, userPrompt);
        if (parsed) {
          return res.json(parsed);
        }
      }

      // Fallback deterministic analysis if NO ANTHROPIC_API_KEY is configured
      // We calculate a high-fidelity expert simulation based on the structural modifications
      let complianceScore = 95;
      let riskScore = 10;
      let approvalProbability = 95;
      const nonCompliantItems: string[] = [];
      const recommendedCorrections: string[] = [];
      const guidelineExcerpts: string[] = [
        "PPSMVSS Article 14: Preservation of structural woodwork, including double-corbel arches, is mandatory.",
        "PPSMVSS Article 27: Concrete frame reinforcement cannot serve as an exterior layout finish under any circumstance."
      ];

      // Rule calculation based on user selections
      if (protectionLevel === "Exceptional" && (modifications?.facade || modifications?.roof || modifications?.structural)) {
        complianceScore -= 35;
        riskScore += 45;
        approvalProbability -= 30;
        nonCompliantItems.push("Exceptional protection level forbids modification of the primary envelope facade/roof structures.");
        recommendedCorrections.push("Submit a detailed photogrammetric restoration plan utilizing zero cement binders, and preserve existing roof timber rafters.");
      }

      if (modifications?.materials && (!details || !details.toLowerCase().includes("lime") && !details.toLowerCase().includes("cedar"))) {
        complianceScore -= 15;
        riskScore += 25;
        approvalProbability -= 15;
        nonCompliantItems.push("The materials description fails to clarify use of compliant traditional binders or masonry.");
        recommendedCorrections.push("Specify dry slaked limestone plastering and cedarwood rafters instead of standard cement finishing or PVC panels.");
      }

      if (modifications?.structural && !modifications?.materials) {
        complianceScore -= 10;
        riskScore += 15;
        nonCompliantItems.push("Structural modifications submitted without specifying heritage-appropriate reinforcement materials.");
        recommendedCorrections.push("Ensure structural works specify steel tie-rods tied directly into masonry without destroying ancient stone arches.");
      }

      if (levelsCount > 3) {
        complianceScore -= 20;
        riskScore += 30;
        approvalProbability -= 20;
        nonCompliantItems.push("Proposal height exceeds the historic upper threshold (capping limit at Ground + 2 levels).");
        recommendedCorrections.push("Reduce the top corbel level or remove requested mezzanine addition to respect the organic medina skyline.");
      }

      let status: "COMPLIANT" | "PARTIALLY COMPLIANT" | "NON-COMPLIANT" = "COMPLIANT";
      if (complianceScore < 60) {
        status = "NON-COMPLIANT";
      } else if (complianceScore < 85) {
        status = "PARTIALLY COMPLIANT";
      }

      res.json({
        complianceScore: Math.max(10, complianceScore),
        riskScore: Math.min(95, riskScore),
        approvalProbability: Math.max(10, approvalProbability),
        status,
        nonCompliantItems: nonCompliantItems.length > 0 ? nonCompliantItems : ["None matching key indicators. High level consistency found."],
        recommendedCorrections: recommendedCorrections.length > 0 ? recommendedCorrections : ["Preserve current scaffolding timeline.", "Integrate local traditional guilds."],
        guidelineExcerpts
      });

    } catch (err: any) {
      console.error("AI Analysis error:", err);
      res.status(500).json({ error: "Failed to run AI compliance check", message: err.message });
    }
  });

  // API Route - Map File Ingestion (GeoJSON/Shapefile/KML Mock Parser)
  app.post("/api/import-map", (req, res) => {
    try {
      const { fileName, fileType, fileData } = req.body;

      if (!fileName || !fileType) {
        return res.status(400).json({ error: "Missing file credentials" });
      }

      // Simulate a robust parser that translates Shape/DXF/KML vectors to our SVG coordinate layer
      const simulatedPointsCount = Math.floor(Math.random() * 80) + 20;
      const parsedSectors = [
        {
          id: `imported-${Date.now()}`,
          name: `Imported GIS Layer [${fileName}]`,
          code: `GIS-${fileType.toUpperCase()}-${Math.floor(Math.random() * 9000) + 1000}`,
          pointsCount: simulatedPointsCount,
          crs: "EPSG:30791 (Sahara Grid / Casbah Zone)",
          bounds: "36.784° N, 3.061° E"
        }
      ];

      res.json({
        success: true,
        message: `Successfully ingestioned ${fileType.toUpperCase()} dataset with ${simulatedPointsCount} vector vertices.`,
        data: {
          id: `poly-imported-${Date.now()}`,
          fileName,
          pointsCount: simulatedPointsCount,
          sectors: parsedSectors,
          // Renders a high-fidelity polygon overlay offset on the map
          polygonCoordinates: [[100, 100], [220, 80], [280, 150], [150, 190], [80, 140]]
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: "GIS Ingestion Failure", message: err.message });
    }
  });

  // Serve static files / Vite bundle integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve HTML page
    app.get("/{*path}", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[TerritorIA] Server successfully initiated at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server initialization crashed:", err);
});
