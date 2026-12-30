// GENERATED from public/Dillon-Harless-Resume.pdf by scripts/sync-resume.ts. Do not edit by hand:
// replace the PDF and run `npm run resume:sync` (builds do this automatically).

export const RESUME_TEXT = `Dillon Harless
Senior Software Engineer | AWS Architecture & Platform | TypeScript, Python, C#/.NET
Wilmington, NC | dillonharless@gmail.com | 910-366-7175
linkedin.com/in/dillonharless | dillonharless.com | github.com/dillonharless18
SUMMARY
Software engineer with 8+ years building cloud applications on AWS and Azure in TypeScript, Python, Java, and
C#/.NET, across healthcare, disaster response, large enterprises, and startups. Co-founded a software company and
led offshore development teams. Architects and builds new products from zero to production, modernizes legacy
systems without downtime, and teaches teams to work effectively with AI coding agents.
SKILLS
Languages: TypeScript, Python, Java, C#, SQL
Frameworks: React, Next.js, Node.js, GraphQL, .NET, ASP.NET Core
Cloud and DevOps: AWS (serverless, DynamoDB data modeling, EC2), AWS CDK, CloudFormation, Terraform,
Docker, Azure (App Service, Azure Functions), Airflow, Bitbucket Pipelines, CI/CD
Data: PostgreSQL, SQL Server, DynamoDB, Redis
Practices: Test-driven development, legacy modernization, database schema migration, feature flags, infrastructure as
code, code review, Agile/Scrum
AI: LangChain, RAG, RAGAS, Vertex AI (Gemini), LLM evaluation, agentic development workflows, AI coding agents
CERTIFICATIONS
- AWS Certified Solutions Architect - Professional
- AWS Certified AI Practitioner
- AWS Certified Developer - Associate
EXPERIENCE
7Factor October 2025 - Present
Software Engineer III September 2026 - Present
Software Engineer II October 2025 - September 2026
- Led large parts of a six-team (~20 engineers), zero-downtime migration of a healthcare client's multi-million-dollar
platform, moving business logic out of stored procedures into test-driven .NET
- Served as acting team lead for a 4-engineer team during the lead's extended absence
- Designed the schema for a status-scoped rights engine that lets a role's existing flat permissions be narrowed to
specific steps of a workflow
- Normalized legacy JSON-in-varchar columns into junction tables using backfills, temporary sync triggers, and
feature flags for a safe, reversible rollout
- Closed a cross-organization data exposure in which the activity changelog showed staff from competing
organizations to each other
- Cut UI page loads from 30+ second timeouts to under 2 seconds and reduced database load by introducing Redis
caching, moving filtering from memory into SQL, and adding paging
- Cut deploys from ~18 to 3 minutes per environment (5 environments) and tests from 8.5 to under 5 minutes via
parallelization; reduced false deploy failures with a cheap machine-tier upgrade
- Drove AI coding-agent adoption: built an agentic pipeline used by 3 teams, ran weekly workshops for 20-30
engineers, and steered teams from 50-file one-shot PRs to small, reviewable ones
- Introduced AI-assisted backlog grooming (Claude skill and scripts) that made grooming about 3x faster, plus context
artifacts such as ticket dependency graphs and component flow graphs
- Stack: C#, .NET, SQL Server (T-SQL), Redis, Docker, React, TypeScript, Azure App Service, Azure Functions,
Terraform, Bitbucket Pipelines
Career Break February 2025 - October 2025
- Family leave after the birth of a child, plus self-directed technical study
Senior Software Engineer | DMI April 2024 - February 2025
- Built a centralized LLM platform for a Fortune 500 pharmaceutical client that unified AI chat across internal products
with use-case-specific prompt suites and RAG, growing adoption from 2 to 4+ products
- Enabled streaming chat responses with Gemini by tracing LangChain's Vertex AI client source, finding async
streaming support the docs said didn't exist, and wiring it in so users no longer waited for full responses
- Helped launch an LLM evaluation tool using RAGAS to baseline platform quality and measure how changes to
system prompts, models, and hyperparameters affected output
- Practiced test-driven development, led in-depth code reviews, and guided other engineers on technical decisions
- Stack: Python, LangChain, Vertex AI (Gemini), RAGAS
Co-founder & Lead Engineer | CloudFruit October 2022 - April 2024
Concurrent with AWS; full-time from October 2023
- Co-founded a software company with two partners and led three offshore developers using Scrum and TDD,
building custom ERP and planning software for a roughly 200-person client
- Led client-facing requirements gathering and scoping, and ran internal budget planning
- Architected and built a three-module ERP integrating AI-driven OCR and QuickBooks Desktop, giving the client
visibility from logistics through operating cash and enabling a follow-on project planning tool
- Connected the ERP to QuickBooks Desktop with custom C#/.NET middleware, and migrated QuickBooks Desktop
from on-premises to AWS EC2
- Cut time to deploy a fully permissioned API endpoint by about 70% by creating a serverless API framework on AWS
CDK
- Stack: TypeScript (React, AWS CDK), C#/.NET
Software Development Engineer | AWS October 2022 - October 2023
- Developed and maintained a large-scale ETL application in Java that processed over 100 TB of data daily
- Engineered the ingestion service data engineers relied on, accepting payloads that pointed to stored data and
triggering Airflow ETL jobs
- Saved roughly 4,000 Data Engineer hours per month by rebuilding a slow, unreliable Python tool every data
engineer depended on into a fast, resilient one
- Cut recurring P1 incidents, including data corruption and overnight pages, from several a week to about one every
other month
- Orchestrated mandated upgrades of flagged production EC2 hosts running live ingestion and queue jobs with zero
downtime and no data loss, then split ingestion and processing onto separate hosts and wrote runbooks
- Stack: Java, Python, Scala, Airflow, TypeScript (React, AWS CDK)
Lead Software Engineer | CORE June 2021 - October 2022
- Co-built COREConnect, a disaster response platform that let people in need and the responders helping them share
information once instead of resubmitting it to several organizations, cutting duplicative work by up to 90%
- Hired and led three offshore developers as the product grew, running the team with Scrum
- Architected, developed, and deployed the serverless application with infrastructure as code (AWS CDK) and CI/CD
- Stack: TypeScript (React, Next.js, GraphQL, AWS CDK), PostgreSQL
Full Stack Software Developer | New Hanover Regional Medical Center November 2018 - June 2021
- Saved $20,000 a month by redesigning a proposed DynamoDB data model that full-scanned on every query, using
composite keys and GSIs so access patterns ran as queries
- Delivered a cryptocurrency rewards application (React Native, Python) to about 7,000 hospital employees
- Created Alexa skills and Lex chatbots that supported nurses' hourly rounding and let patients give feedback on their
stay
- Stack: TypeScript (React), JavaScript (Alexa Skills Kit), Python (Chalice, Django)
Software Developer Intern | Liberty Healthcare May 2017 - November 2018
- Built ASP.NET Core (C#) web applications and T-SQL stored procedures feeding SAP Crystal Reports
EDUCATION
M.S. in Computer Science and Information Systems | University of North Carolina Wilmington, May 2022
B.S. in Computer Science and Information Systems | University of North Carolina Wilmington, 2017`;
