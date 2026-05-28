from langchain_openai import OpenAIEmbeddings
from langchain.evaluation import load_evaluator
from dotenv import load_dotenv
import os
import openai
#load environment variables from .env file
load_dotenv()
#set OpenAI API key
openai.api_key = os.getenv("OPENAI_API_KEY")
def main():
    #embeddings
    embedding = OpenAIEmbeddings()
    vector=embedding.embed_query("apple")
    print(f"vector for apple: {vector}")
    print(f"vector for apple length: {len(vector)}")
    #comparision vectors
    eval=load_evaluator("embedding_distance")
    words=["apple","banana","grape"]
    x=eval.evaluate_strings(
        prediction=words[0],
        reference=words[1]
    )
    print(f"Distance between {words[0]} and {words[1]}: {x['score']}" )
if __name__ == "__main__":
    main()