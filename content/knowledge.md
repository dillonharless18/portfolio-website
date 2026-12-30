# Knowledge base entries for the AI chat

Facts about Dillon that are not on his resume. `npm run knowledge:sync` loads them into the vector database
alongside the resume, and removes entries that are deleted from this file.

Every line that starts with "- " is one entry. Each must make sense on its own and name Dillon, because the
chat sees only a handful of entries per question. Headings and other lines are ignored.

## Career path

- Dillon started his career as the sole developer building Alexa skills, then grew into a full-stack and cloud engineer working for both startups and large corporations
- Dillon was hired by CORE together with a friend to build COREConnect from scratch, and about nine months in he hired three offshore developers to help as the product grew
- Dillon's CORE work was disaster response software: mostly natural disasters, but really any situation where real people need help
- At CORE, "duplicative work" meant that people needing help, and the people helping them, kept submitting the same information to several different organizations, which COREConnect removed
- Dillon told AWS about CloudFruit when he was hired, and AWS approved it as long as it didn't interfere with his work there
- Dillon took a planned career break in 2025 for family leave after the birth of a child, and used the time for self-directed technical study before joining 7Factor
- Software Engineer III is considered a senior engineering level at 7Factor
- At 7Factor, Dillon served as acting team lead of a four-engineer team while that team's lead was out for an extended period

## 7Factor

- Dillon's 7Factor client is a healthcare company whose customers are healthcare facilities and their staff, not patients
- In the 7Factor migration, a distinguished engineer set some of the overall patterns, and Dillon led his team in applying them across large parts of the system
- Dillon migrated legacy business logic out of database stored procedures into a modern C# (.NET) application using test-driven development, making it more maintainable and more responsive
- Dillon removed legacy JSON-in-varchar columns by expanding them into junction tables, backfilling the data, and adding temporary triggers to keep old and new tables in sync so feature flags could be turned off safely, then phased the old columns out methodically
- Dillon designed database schemas for entirely new features at 7Factor, not just migrations of old ones
- Dillon designed the schema for a status-scoped rights engine: some entities move through a workflow, and certain roles may only act on an entity at certain workflow steps, so a role's existing flat rights can be narrowed to specific steps within a healthcare practice
- Dillon cut UI page load times by moving filtering out of application memory into SQL, adding paging, loading only the data each page needed, optimizing algorithms in the code, and introducing Redis caching, which also reduced load on the database
- Dillon cut deployment time by running deployments to four of the five environments in parallel
- To stop deployments that falsely reported failure, Dillon researched several options and chose to bump the machine tier, because it was cheap, effective, and much faster to ship than the alternatives
- Dillon sped up the 7Factor test suite by parallelizing tests where possible, removing tests that weren't needed, and removing unnecessary setup from several tests
- All of the applications on Dillon's 7Factor client project are containerized with Docker, and Dillon wrote and committed scripts that help other developers run them locally
- Dillon pushed back on trying to "one-shot" features with AI in 50-file pull requests, and helped developers scaffold project documents with Claude so work came in smaller pull requests that were easier to follow
- Dillon introduced AI-generated context artifacts such as a ticket dependency graph, which shows which tickets block others so the team can prioritize work toward business goals
- Dillon created what he calls a flow graph, which shows how one component of a system works and what its methods do before anyone opens the code
- Dillon's AI-assisted backlog grooming uses a Claude skill and scripts to align with product on open questions, producing well-organized Confluence documents that the team can collaborate on

## DMI

- At DMI, Dillon's LLM platform held a suite of stored prompts, and the platform chose which one to inject into each call based on the internal customer's use case
- Dillon's DMI platform unified how internal products added AI chat, and let developers use retrieval-augmented generation for research and document creation
- Dillon's DMI work was built with LangChain in Python, before tools like Claude Code were widely used
- The LangChain docs said Gemini didn't support async streaming, but Dillon read the source code of LangChain's Vertex AI client, found that it did, and hooked into that path so users saw chat responses stream in instead of waiting for the whole answer
- At DMI, Dillon helped get an evaluation tool off the ground that used RAGAS to form performance baselines and measure how changes to stored system prompts, model choice, and hyperparameters affected the platform's output
- Dillon has used DeepEval as well as RAGAS for evaluating LLM applications

## CloudFruit

- CloudFruit had three co-founders, and Dillon led its three offshore developers
- Besides engineering, Dillon handled much of CloudFruit's business side: he led internal budget calls and almost all client-facing requirements gathering and scoping
- CloudFruit's main client was a company of roughly 200 people, and Dillon's ERP gave them visibility into everything from logistics to their actual operating cash
- The data in Dillon's ERP made possible a separate project planning tool that CloudFruit also built for the same client
- Dillon's QuickBooks Desktop integration uses a message-driven architecture: the QuickBooks Desktop SDK reads and writes data, and AWS SQS carries messages between QuickBooks and the other application
- Dillon built a "Code-ified Lambda Factory," a framework that auto-discovers Lambda functions in an AWS CDK app and wires them into the infrastructure, which sped up deployments considerably
- Dillon wrote the AWS CDK infrastructure for CloudFruit's serverless ERP, and it uses his Lambda Factory to create its Lambda functions

## AWS

- When Dillon joined his AWS team, there were many P1 incidents, including corrupted data and engineers being paged at odd hours of the night, and he resolved a large share of them
- The data engineers were Dillon's main customers at AWS, and his ingestion service received payloads pointing to stored data locations, then triggered Airflow ETL jobs that stored the data elsewhere
- At AWS, Dillon rebuilt a Python script that every data engineer relied on but that was unreliable, slow, buggy, and not resilient
- When AWS mandated upgrades to EC2 instances that a tool had flagged, Dillon orchestrated the timing so the updates caused no data loss or corruption
- The same AWS machines both ran ingestion and pulled from queues, so during the upgrades Dillon sometimes killed processes by hand to contain immediate risks, then separated processing onto different machines for good
- Dillon wrote runbooks so other engineers could patch those AWS machines safely with zero downtime

## New Hanover Regional Medical Center

- At New Hanover Regional Medical Center, an offshore team had proposed a DynamoDB design that caused a full scan on every query
- Dillon studied Rick Houlihan's AWS re:Invent talks on DynamoDB, then redesigned the data model with composite keys and the right global secondary indexes so queries replaced scans, saving about $20,000 a month
- The cryptocurrency rewards app Dillon built at New Hanover Regional Medical Center was for the hospital's employees, about 7,000 people
- Dillon's Alexa skills helped nurses with hourly rounding and gave patients a way to give feedback about their hospital stay

## Personal projects

- For his graduate capstone, Dillon used machine learning with Python, Pandas, and PyTorch to predict a surf "Fun Factor," using weather data and real historical surf reports he scraped from a local site called WBLiveSurf
- Dillon built this portfolio site with Next.js and TypeScript, including this AI chat, which uses retrieval-augmented generation over a Postgres vector database

## How he works

- Dillon believes AI has made him about ten times more productive, but he also thinks it is not a replacement for human judgment and can just as easily make an engineer ten times less productive
- Dillon prefers the simplest fix that works: when several options solve a problem, he weighs cost, effectiveness, and time to ship
- Dillon writes code test-first and keeps changes small and reviewable
