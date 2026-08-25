/**
 * Task 2 public band descriptors, bands 5–8, condensed to the phrases the
 * marker must actually match against. Wording follows the official IELTS
 * Writing Task 2 band descriptors (public version).
 *
 * Kept as data rather than inlined in a prompt string so that the marking
 * prompt and the UI's "why this band" copy can never drift apart.
 */

export interface DescriptorBand {
  band: number;
  taskResponse: string;
  coherence: string;
  lexical: string;
  grammar: string;
}

export const DESCRIPTORS: DescriptorBand[] = [
  {
    band: 8,
    taskResponse:
      "sufficiently addresses all parts of the task; presents a well-developed response with relevant, extended and supported ideas",
    coherence:
      "sequences information and ideas logically; manages all aspects of cohesion well; uses paragraphing sufficiently and appropriately",
    lexical:
      "uses a wide resource fluently and flexibly to convey precise meanings; skilfully uses uncommon lexical items; occasional errors in word choice and collocation",
    grammar:
      "uses a wide range of structures; the majority of sentences are error-free; makes only very occasional errors or inappropriacies",
  },
  {
    band: 7,
    taskResponse:
      "addresses all parts of the task; presents a clear position throughout the response; presents, extends and supports main ideas, but there may be a tendency to over-generalise and/or supporting ideas may lack focus",
    coherence:
      "logically organises information and ideas; there is clear progression throughout; uses a range of cohesive devices appropriately although there may be some under-/over-use",
    lexical:
      "uses a sufficient range of vocabulary to allow some flexibility and precision; uses less common lexical items with some awareness of style and collocation; may produce occasional errors in word choice, spelling and/or word formation",
    grammar:
      "uses a variety of complex structures; produces frequent error-free sentences; has good control of grammar and punctuation but may make a few errors",
  },
  {
    band: 6,
    taskResponse:
      "addresses all parts of the task although some parts may be more fully covered than others; presents a relevant position although the conclusions may become unclear or repetitive; presents relevant main ideas but some may be inadequately developed/unclear",
    coherence:
      "arranges information and ideas coherently and there is a clear overall progression; uses cohesive devices effectively, but cohesion within and/or between sentences may be faulty or mechanical",
    lexical:
      "uses an adequate range of vocabulary for the task; attempts to use less common vocabulary but with some inaccuracy; makes some errors in spelling and/or word formation, but they do not impede communication",
    grammar:
      "uses a mix of simple and complex sentence forms; makes some errors in grammar and punctuation but they rarely reduce communication",
  },
  {
    band: 5,
    taskResponse:
      "addresses the task only partially; the format may be inappropriate in places; expresses a position but the development is not always clear and there may be no conclusions drawn; presents some main ideas but these are limited and not sufficiently developed",
    coherence:
      "presents information with some organisation but there may be a lack of overall progression; makes inadequate, inaccurate or over-use of cohesive devices; may be repetitive because of lack of referencing and substitution",
    lexical:
      "uses a limited range of vocabulary, but this is minimally adequate for the task; may make noticeable errors in spelling and/or word formation that may cause some difficulty for the reader",
    grammar:
      "uses only a limited range of structures; attempts complex sentences but these tend to be less accurate than simple sentences; may make frequent grammatical errors and punctuation may be faulty",
  },
];

export const CRITERION_LABEL = {
  taskResponse: "Task response",
  coherence: "Coherence & cohesion",
  lexical: "Lexical resource",
  grammar: "Grammatical range & accuracy",
} as const;

export type CriterionKey = keyof typeof CRITERION_LABEL;

export function descriptorsAsText(): string {
  return DESCRIPTORS.map(
    (d) =>
      `BAND ${d.band}\n` +
      `- Task response: ${d.taskResponse}\n` +
      `- Coherence and cohesion: ${d.coherence}\n` +
      `- Lexical resource: ${d.lexical}\n` +
      `- Grammatical range and accuracy: ${d.grammar}`,
  ).join("\n\n");
}
