import { GoogleGenerativeAI } from "@google/generative-ai";

export class AiService {
  private static genAI: GoogleGenerativeAI;
  private static readonly fallbackModels = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-flash-latest",
  ];
  private static readonly requestTimeoutMs = 30000;
  private static readonly maxNetworkRetries = 2;

  private static getClient() {
    if (!this.genAI) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY non configuree dans le fichier .env");
      }

      this.genAI = new GoogleGenerativeAI(apiKey);
    }

    return this.genAI;
  }

  private static getCandidateModels() {
    const configuredModel = process.env.GEMINI_MODEL?.trim();

    return Array.from(
      new Set(
        [configuredModel, ...this.fallbackModels].filter(
          (model): model is string => Boolean(model)
        )
      )
    );
  }

  private static isModelNotFoundError(error: unknown) {
    const message =
      error instanceof Error ? error.message : String(error ?? "");

    return (
      message.includes("404") &&
      message.includes("models/") &&
      message.includes("generateContent")
    );
  }

  private static isTransientNetworkError(error: unknown) {
    const message =
      error instanceof Error ? error.message.toLowerCase() : String(error ?? "").toLowerCase();

    return (
      message.includes("fetch failed") ||
      message.includes("timeout") ||
      message.includes("econnreset") ||
      message.includes("enotfound") ||
      message.includes("socket hang up") ||
      message.includes("und_err")
    );
  }

  private static async wait(ms: number) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  private static toPublicError(error: unknown) {
    const message =
      error instanceof Error ? error.message : String(error ?? "Erreur inconnue");

    if (this.isTransientNetworkError(error)) {
      return new Error(
        `Connexion a Gemini impossible pour le moment. Verifiez la connexion reseau du serveur puis reessayez. Details: ${message}`
      );
    }

    return error instanceof Error ? error : new Error(message);
  }

  static async generateDescription(productInfo: {
    title: string;
    price: number;
    category?: string;
    attributes?: Record<string, any>;
  }) {
    const prompt = `
      Tu es un expert en marketing digital pour WazaShop, une plateforme de vente sur WhatsApp au Cameroun.
      Genere une description de produit captivante et persuasive pour un post WhatsApp.

      Informations du produit :
      - Nom : ${productInfo.title}
      - Prix : ${productInfo.price.toLocaleString()} FCFA
      - Categorie : ${productInfo.category || "General"}
      - Details specifiques : ${JSON.stringify(productInfo.attributes || {})}

      Consignes :
      1. Utilise un ton amical et vendeur (style "Vendeur de confiance").
      2. Utilise des emojis de maniere pertinente.
      3. Structure le texte : une accroche forte, 3-4 points forts du produit, et un appel a l'action.
      4. Mentionne que le client peut commander directement via le lien de la boutique.
      5. Sois concis (format WhatsApp).
      6. Reponds uniquement avec le texte de la description.
    `;

    try {
      const client = this.getClient();
      let lastError: unknown;

      for (const modelName of this.getCandidateModels()) {
        const model = client.getGenerativeModel({ model: modelName });

        for (let attempt = 1; attempt <= this.maxNetworkRetries + 1; attempt++) {
          try {
            const result = await model.generateContent(prompt, {
              timeout: this.requestTimeoutMs,
            });
            const response = await result.response;

            return response.text().trim();
          } catch (error) {
            lastError = error;

            if (this.isModelNotFoundError(error)) {
              console.warn(
                `Modele Gemini indisponible: ${modelName}. Tentative du suivant...`
              );
              break;
            }

            if (
              this.isTransientNetworkError(error) &&
              attempt <= this.maxNetworkRetries
            ) {
              console.warn(
                `Erreur reseau Gemini sur ${modelName}, tentative ${attempt}/${this.maxNetworkRetries + 1}. Nouvelle tentative...`
              );
              await this.wait(500 * attempt);
              continue;
            }

            throw this.toPublicError(error);
          }
        }
      }

      throw this.toPublicError(
        lastError ||
          new Error("Aucun modele Gemini compatible n'a pu etre utilise.")
      );
    } catch (error: any) {
      console.error("Erreur detaillee Gemini :", error);
      throw error;
    }
  }
}
