import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getTopicBySlug, cacheAiExplanation } from "@/lib/mockDb";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { topicTitle, topicDescription, slug } = body;

    if (!topicTitle || !slug) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    const hasSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // 1. Check database cache first
    if (hasSupabase) {
      try {
        const supabase = createClient();
        const { data: talk } = await supabase
          .from("talks")
          .select("ai_explanation")
          .eq("slug", slug)
          .single();

        if (talk?.ai_explanation) {
          const cached = talk.ai_explanation;
          // Return cached response instantly as a stream so useCompletion hook receives it correctly
          const encoder = new TextEncoder();
          const stream = new ReadableStream({
            start(controller) {
              controller.enqueue(encoder.encode(JSON.stringify(cached, null, 2)));
              controller.close();
            }
          });
          return new Response(stream, {
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
        }
      } catch (err) {
        console.error("Cache read failed, proceeding to generate", err);
      }
    } else {
      // Local mock DB cache check
      const topic = getTopicBySlug(slug);
      if (topic?.ai_explanation) {
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode(JSON.stringify(topic.ai_explanation, null, 2)));
            controller.close();
          }
        });
        return new Response(stream, {
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    }

    // 2. Perform Explainer Streaming (Live Anthropic or Mock Fallback)
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (apiKey) {
      // Call Anthropic API
      const systemPrompt = `You are an intellectual guide for Yugantar, a platform where ideas shape eras. Given a topic title and description, generate a structured JSON explanation with keys: simpleWords, biggerPicture, whyNow. Write with the depth of a TED curator and the clarity of a great teacher. Be concise but profound.
Return ONLY raw JSON, with no explanation, no markdown wraps, and no formatting block indicators. Make sure the JSON keys match exactly:
{
  "simpleWords": "three sentences in simple plain language",
  "biggerPicture": "two paragraphs of historical/cultural context",
  "whyNow": "two paragraphs of current world relevance"
}`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 1500,
          system: systemPrompt,
          messages: [
            {
              role: "user",
              content: `Topic: "${topicTitle}"\nDescription: "${topicDescription}"\n\nProvide the structured JSON explanation.`
            }
          ],
          stream: true
        })
      });

      if (!response.ok) {
        throw new Error(`Anthropic API returned status ${response.status}`);
      }

      // Stream processor
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      const encoder = new TextEncoder();

      let bufferedText = "";

      const rawStream = new ReadableStream({
        async start(controller) {
          let buffer = "";
          try {
            while (true) {
              const { done, value } = await reader!.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n");
              buffer = lines.pop() || "";

              for (const line of lines) {
                const cleaned = line.trim();
                if (cleaned.startsWith("data: ")) {
                  const content = cleaned.substring(6).trim();
                  if (content === "[DONE]") continue;
                  try {
                    const parsed = JSON.parse(content);
                    if (parsed.type === "content_block_delta" && parsed.delta?.text) {
                      const textChunk = parsed.delta.text;
                      bufferedText += textChunk;
                      controller.enqueue(encoder.encode(textChunk));
                    }
                  } catch (e) {
                    // skip parsing errors
                  }
                }
              }
            }
          } catch (e) {
            console.error("Stream reading error:", e);
          } finally {
            controller.close();
          }
        }
      });

      // Transform stream to intercept final output and cache in background
      const cacheTransform = new TransformStream({
        transform(chunk, controller) {
          controller.enqueue(chunk);
        },
        flush() {
          // Stream completed, attempt caching
          try {
            const parsed = parseTextExplanation(bufferedText);
            saveExplanationToDb(slug, parsed, hasSupabase);
          } catch (err) {
            console.error("Failed to parse and cache explanation on flush", err);
          }
        }
      });

      return new Response(rawStream.pipeThrough(cacheTransform), {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-cache"
        }
      });

    } else {
      // 3. Fallback: Stream Mock Claude JSON response
      const mockResult = {
        simpleWords: `In simple terms, "${topicTitle}" is a conceptual bridge connecting historical frameworks with futuristic systems. It translates ancient wisdom into operational algorithms to solve modern coordination failures. Ultimately, it redefines how human communities organize resources without relying on centralized cartels.`,
        biggerPicture: `The deeper civilizational context of "${topicTitle}" sits at the intersection of cultural heritage and cutting-edge technology. Historically, systems of trust and peer-to-peer distribution were maintained through community guilds (Shrenis) and local covenants. By extracting these decentralized protocols and encoding them into Web3 architectures, Yugantar scales ancient trust systems to global proportions, ensuring that future progress does not erase the evolutionary heritage of human cooperation.\n\nFurthermore, this synthesis models the universe not as a collection of static assets to be monopolized, but as a flowing system of cosmic energy. It challenges the reductionist worldview that dominates modern urban spaces, proposing instead that structures must breath and interact in absolute alignment with ecological paths and natural forces.`,
        whyNow: `As modern institutions face declining trust and rising inequality, the need for decentralized alternatives has never been more urgent. Systems of centralized data extraction and rent-seeking finance are reaching their absolute limits. "${topicTitle}" offers a practical pathway out of the current crisis, empowering communities to establish self-sovereign networks that preserve capital flow and secure Dharmic alignment for the next yuga.\n\nAdditionally, the rapid emergence of autonomous systems requires a solid ethical foundation. Training neural networks on Western paradigms alone is resulting in algorithms that prioritize raw profit. Injecting Indian logical frameworks ensures that future AI remains context-dependent, multi-faceted, and balanced for long-term ecological survival.`
      };

      const mockText = JSON.stringify(mockResult, null, 2);
      const encoder = new TextEncoder();
      const words = mockText.split(" ");
      let buffer = "";

      const mockStream = new ReadableStream({
        async start(controller) {
          for (const word of words) {
            const chunk = word + " ";
            buffer += chunk;
            controller.enqueue(encoder.encode(chunk));
            await new Promise((resolve) => setTimeout(resolve, 40));
          }
          
          // Cache mock results
          try {
            saveExplanationToDb(slug, mockResult, hasSupabase);
          } catch (err) {
            console.error("Mock cache save failed", err);
          }

          controller.close();
        }
      });

      return new Response(mockStream, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-cache"
        }
      });
    }

  } catch (err) {
    console.error("AI explain endpoint failed:", err);
    return NextResponse.json({ error: "Failed to process AI explain request" }, { status: 500 });
  }
}

// Helpers for caching
function parseTextExplanation(text: string) {
  try {
    const parsed = JSON.parse(text.trim());
    return {
      simpleWords: parsed.simpleWords || "",
      biggerPicture: parsed.biggerPicture || "",
      whyNow: parsed.whyNow || ""
    };
  } catch (e) {
    // Attempt extract keys via regex
    const simpleMatch = text.match(/"simpleWords"\s*:\s*"(.*?)(?:"|$)/s);
    const biggerMatch = text.match(/"biggerPicture"\s*:\s*"(.*?)(?:"|$)/s);
    const whyMatch = text.match(/"whyNow"\s*:\s*"(.*?)(?:"|$)/s);

    const clean = (str: string) => str.replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\/g, "");

    return {
      simpleWords: simpleMatch ? clean(simpleMatch[1]) : "Could not generate simple words explanation.",
      biggerPicture: biggerMatch ? clean(biggerMatch[1]) : "Could not generate historical context explanation.",
      whyNow: whyMatch ? clean(whyMatch[1]) : "Could not generate modern relevance explanation."
    };
  }
}

async function saveExplanationToDb(slug: string, explanation: any, hasSupabase: any) {
  if (hasSupabase) {
    try {
      const supabase = createClient();
      await supabase
        .from("talks")
        .update({ ai_explanation: explanation })
        .eq("slug", slug);
    } catch (e) {
      console.error("Failed to write to Supabase cache", e);
    }
  } else {
    cacheAiExplanation(slug, explanation);
  }
}
