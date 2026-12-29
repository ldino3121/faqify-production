
import { Features } from "@/components/sections/Features";
import { Pricing } from "@/components/sections/Pricing";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { FAQ } from "@/components/sections/FAQ";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-black text-white">
      <Header />
      <main>
        <section className="pt-32 pb-14 px-6 text-center">
          <p className="text-blue-400 font-semibold">Searchable FAQs for websites and online stores</p>
          <h1 className="text-4xl md:text-6xl font-bold my-6 max-w-4xl mx-auto">Turn your policies into answers customers can find</h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-300">Start with a web page, text or document. Review the AI-generated answers, then embed a searchable FAQ widget on your site.</p>
          <div className="flex flex-wrap justify-center gap-4 my-7">
            <a className="bg-blue-600 rounded-lg px-6 py-3 font-semibold" href="/demo">Try the demo</a>
            <a className="border border-gray-500 rounded-lg px-6 py-3" href="/signup">Start free</a>
          </div>
          <p className="text-gray-300">5 introductory FAQ credits once · No card required</p>
        </section>
        <section id="examples" className="max-w-3xl mx-auto px-6 py-10 scroll-mt-20">
          <h2 className="text-3xl font-bold">One returns policy, three answers</h2>
          <p className="my-5 text-gray-300">Illustrative store policy — Customers may request a return within 30 days of delivery. Items must be unused. The store covers postage for damaged goods. Otherwise the customer pays.</p>
          {[
            ["How long do I have?", "Request a return within 30 days of delivery."],
            ["Can I return something I have used?", "Only unused items are eligible under this sample policy."],
            ["Who pays for return postage?", "The store pays for damaged goods. You pay for other returns."]
          ].map(([question, answer]) => (
            <details key={question} className="border-b border-gray-700 py-4">
              <summary className="font-semibold cursor-pointer">{question}</summary>
              <p className="pt-3 text-gray-300">{answer}</p>
            </details>
          ))}
          <p className="mt-6 text-gray-300">Before publishing, check the starting date. This policy counts from delivery, so an answer that says “30 days from purchase” needs correcting.</p>
        </section>
      <Features />
      <HowItWorks />
      <Pricing />
      <FAQ />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
