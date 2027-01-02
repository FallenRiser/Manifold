import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { ColourChannelsLab } from "@/components/labs/ColourChannelsLab";

export const metadata = {
  title: "Convolutional networks — Manifold",
  description:
    "What a computer gets when you show it a picture, why pictures aren't like rows of a table, and the two promises that make networks for pictures work: near things belong together, and what's worth finding here is worth finding there.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeGrid = `digit = test_y.tolist().index(3)                     # the first 3 among the test pictures
picture = test_x[digit]
print("shape:", picture.shape, " darkest:", picture.min(), " brightest:", picture.max())

for row in picture:
    print("  ".join(f"{value:.1f}" for value in row))

print()
for row in picture:                                  # the same numbers, printed as light
    print("".join(" .:-=+*#%@"[int(value * 9)] * 2 for value in row))`;
const outGrid = `shape: (8, 8)  darkest: 0.0  brightest: 1.0
0.0  0.2  0.8  0.9  1.0  1.0  0.2  0.0
0.0  0.4  1.0  0.6  0.6  1.0  0.4  0.0
0.0  0.0  0.2  0.0  0.7  0.9  0.1  0.0
0.0  0.0  0.0  0.2  1.0  0.4  0.0  0.0
0.0  0.0  0.0  0.4  1.0  0.2  0.0  0.0
0.0  0.0  0.0  0.0  0.8  0.7  0.0  0.0
0.0  0.0  0.2  0.3  0.9  0.9  0.0  0.0
0.0  0.2  1.0  1.0  0.9  0.4  0.0  0.0

  ..**%%@@@@..  
  --@@++++@@--  
    ..  **%%    
      ::@@--    
      --@@::    
        ##**    
    ::::%%##    
  ..@@@@%%--    `;

export default function ConvolutionalNetworksPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Beginner"]}
        title={<>A picture is a grid of numbers</>}
        intro={<>You see a cat. The computer gets 5,184 numbers between 0 and 1, and not one of them says &ldquo;cat&rdquo;. How does anything get from there to here?</>}
      />

      <div className="lesson">
        <h2>What the computer sees</h2>
        <p>
          A picture is cut into small squares, the <strong>pixels</strong>. For a grey picture, each pixel is one number that says how bright it is: 0 for black, 1 for white. (Files often use 0 to 255. Divide by 255, and you&rsquo;re there.)
        </p>
        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeGrid} />
        <CodeOutput>{outGrid}</CodeOutput>
        <p>
          Sixty-four numbers, eight rows of eight. Printed as light, you see a 3 at once. In the numbers above it, you don&rsquo;t. A network has only the numbers.
        </p>

        <h2>Colour is three pictures</h2>
        <p>
          A colour picture has three numbers for each pixel: how much red, how much green, how much blue. So it&rsquo;s really three grey pictures on top of each other. They&rsquo;re called <strong>channels</strong>, and a picture of 72 by 108 pixels has the shape (3, 72, 108).
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>You mix the three channels into one: once the red, minus once the green, and no blue. What&rsquo;s left of a grey wall?</>}
          options={["A darker grey wall", "Nearly nothing", "A red wall"]}
          nudge="Locked in. The lab has a button for it."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Look at the three channels of the cup first. Which one is the brightest in the coffee, and why? Then set the weights yourself: how do you make everything vanish except what&rsquo;s reddish brown?</>}
          insight={<>Coffee is bright in the red channel and dark in the blue one. A grey thing has the same number in all three. So weights that add up to 0 wipe out everything grey and leave only colour. With three numbers you&rsquo;ve built a detector. That&rsquo;s how a network sees colour, too.</>}
        >
          <ColourChannelsLab />
        </LabFrame>

        <h2>Why a picture isn&rsquo;t a row of a table</h2>
        <p>You could write all pixels one after the other and treat them like the columns of a table. But think about what&rsquo;s different:</p>
        <Facts
          head={["", "A table of flats", "A picture"]}
          rows={[
            ["What a column means", "always the same: the size, the price", "nothing by itself. Pixel 1,734 is a whisker in one picture and wall in the next"],
            ["Shuffle the columns", "nothing is lost", "everything is lost"],
            ["Move everything by one", "makes no sense", "it’s still the same cat"],
            ["How many", "10 to 100", "a small photo has 150,000"],
          ]}
        />
        <p>
          The second row is the important one. In a picture, <strong>neighbours belong together</strong>. An eye is a group of pixels that lie side by side, and it&rsquo;s an eye because of how they lie.
        </p>

        <h2>Two promises</h2>
        <p>Networks for pictures are built on two assumptions about the world. They&rsquo;re so natural that you may never have noticed them:</p>
        <ol>
          <li><strong>What belongs together lies close together.</strong> To find an edge, you need a few neighbouring pixels and not the whole picture.</li>
          <li><strong>What&rsquo;s worth finding here is worth finding there.</strong> An edge at the top left is the same kind of thing as an edge at the bottom right.</li>
        </ol>
        <p>
          A network that has these two built in is called <strong>convolutional</strong>. It needs a fraction of the weights and a fraction of the pictures. This track builds one from the ground up, and then tests whether the promises are really kept.
        </p>

        <Callout color={AQUA} title="The promises can be wrong">
          <p style={{ marginBottom: 0 }}>
            In an X-ray of a chest, the heart is always on the same side. In a passport photo, the eyes are always at the same height. There, a place <em>does</em> mean something, and a network that ignores places throws something away. Ask about your pictures before you take the promises for granted.
          </p>
        </Callout>

        <Backlinks items={[{ label: "What a network computes", href: "/learn/perceptron-to-mlp" }, { label: "Squeezing the digits: PCA", href: "/learn/pca" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers", label: "Attention and transformers" }} next={{ href: "/learn/convolutional-networks/plain-networks", label: "What a plain network gets wrong" }} />
    </article>
  );
}
