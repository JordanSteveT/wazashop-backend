import { GoogleGenerativeAI } from "@google/generative-ai";

export class AiService {
  private static genAI: GoogleGenerativeAI;

  private static getModel() {
    if (!this.genAI) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY non configurée dans le fichier .env");
      this.genAI = new GoogleGenerativeAI(apiKey);
    }
    return this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  }

  static async generateDescription(productInfo: {
    title: string;
    price: number;
    category?: string;
    attributes?: Record<string, any>;
  }) {
    const model = this.getModel();

    const prompt = `
      Tu es un expert en marketing digital pour WazaShop, une plateforme de vente sur WhatsApp au Cameroun.
      Génère une description de produit captivante et persuasive pour un post WhatsApp.
      
      Informations du produit :
      - Nom : ${productInfo.title}
      - Prix : ${productInfo.price.toLocaleString()} FCFA
      - Catégorie : ${productInfo.category || 'Général'}
      - Détails spécifiques : ${JSON.stringify(productInfo.attributes || {})}

      Consignes :
      1. Utilise un ton amical et vendeur (style "Vendeur de confiance").
      2. Utilise des emojis de manière pertinente.
      3. Structure le texte : Une accroche forte, 3-4 points forts du produit, et un appel à l'action.
      4. Mentionne que le client peut commander directement via le lien de la boutique.
      5. Sois concis (format WhatsApp).
      6. Réponds uniquement avec le texte de la description.
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error: any) {
      console.error("Erreur détaillée Gemini :", error);
      throw error;
    }
  }
}
