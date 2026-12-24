---
id: business-analysis-glossary
title: Business Analysis Glossary
category: glossary
tracks: [business-analysis]
languages: [text]
summary: Plain-language definitions of the terms used in the Business Analyst track, in projects and in job interviews, from acceptance criteria to workaround.
---
# Business Analysis Glossary

Short, plain-language definitions with an example where it helps. Terms are in alphabetical order; a word in **bold** inside a
definition has its own entry. Companies use some of these words differently, so ask what is meant before you argue.

## A

**Acceptance criteria** - The conditions a result must meet to be accepted, written as rules or as **Given-When-Then** scenarios. They belong to
one **user story**; the **Definition of Done** applies to all work.

**Accountable** - The one person who answers for a result or a decision. In a **RACI** matrix every row has exactly one.

**Activity diagram** - A **UML** diagram that shows the steps and decisions inside one flow. Close to **BPMN**.

**Actor** - A role outside the system that wants something from it or supports it: a customer, a clerk, another system.

**API** - Application programming interface: an agreed way in which one program asks another for something.

**As-is** - The process as it really runs today, with its detours. The opposite is **to-be**.

**Assumption** - Something we treat as true without proof. Write it down, name who can check it, and test the riskiest one first.

**Attribute** - A fact about an **entity**, for example the ship-by date of an order line.

## B

**BABOK Guide** - The guide to the business analysis body of knowledge, published by the IIBA. A common source for terms and techniques.

**Baseline** - The value before the change, for example 210 status calls in admission month. Without it nobody can prove an improvement.

**Batch** - Data exchanged or processed in one go at a fixed time, for example one file every night.

**Benefit** - A useful effect of a change. Only a changed payment is money in the calculation; other benefits keep their own number.

**BPMN** - Business Process Model and Notation: a standard for process diagrams, published by the OMG.

**BRD** - Business requirements document: explains the goals, the scope and the needs to the business. Compare **SRS**.

**Business case** - A comparison of options with their costs, benefits and risks that prepares a decision, including the option to do nothing.

**Business rule** - A specific, testable instruction under the control of the business. It would still be valid if all computers were switched off.

## C

**Cardinality** - How many instances may take part in a **relationship** at most: one or many. Compare **optionality**.

**Change request** - A wish to alter something that was agreed. It is decided with impact, options and price in view.

**Constraint** - A real limit on the possible solutions, such as a law, a fixed date or an existing system. A preference is not a constraint.

**Context** - The surroundings that influence a change: season, laws, habits, other systems.

## D

**Dashboard** - A small set of current figures for somebody who decides regularly. A **report** answers questions in detail.

**Data dictionary** - A list that defines for each **attribute** its meaning, allowed values, whether it may be empty, and its owner.

**Decision table** - A table that shows the result for each combination of conditions. It should have no gaps and no conflicts.

**Defect** - The system does not do what was agreed. Compare **change request**.

**Definition of Done** - In Scrum, the formal description of the quality state that finished work must have. The same for every item, unlike **acceptance criteria**.

**Discount rate** - The yearly percentage by which later money counts less in the **net present value**. Given by finance.

**DMN** - Decision Model and Notation: a standard for decisions and decision tables, published by the OMG.

## E

**Elicitation** - Drawing out information from people, documents, observation and data. More than collecting, because much of it is unspoken.

**Entity** - A kind of thing the business keeps facts about: buyer, order, shipment. One particular buyer is an instance.

**Entry and exit criteria** - What must be true before a test may begin, and what must be reached before it is finished. Fixed beforehand.

**Epic** - A large item that will be split into several **user stories**.

**Extension** - In a **use case**, the description of what else can happen at a step, for example `3a PIN is wrong`.

## F

**Field mapping** - A table that says how each source field becomes a target field: rule, unit, required or not, meaning of empty.

**Fishbone diagram** - A picture that groups possible causes around a problem. Every entry is a hypothesis until it is checked. Also called Ishikawa diagram.

**Five whys** - Following one chain of causes by asking "why?" again and again, with evidence at every step. Five is not a fixed number.

**Functional requirement** - What the solution must do. Compare **non-functional requirement**.

## G

**Gap analysis** - Comparing the current state with the desired one and naming what is missing between them.

**Gateway** - A point in **BPMN** where the flow splits or merges. Exclusive (X): exactly one path. Parallel (+): all paths.

**Given-When-Then** - A form for scenarios: the situation, one action, the visible result, with concrete values.

**Grain** - What one row stands for: one order, one item, one payment. Adding up at the wrong grain doubles money.

## H

**Handover** - The moment when work passes from one role to another. Most waiting time sits here.

**Hit policy** - The mark on a **decision table** that says how rows are used, for example unique (U) or first (F).

## I

**Idempotent** - Sending the same request again has no further effect. A unique reference number makes a repeat harmless.

**Impact analysis** - Following the links from a proposed change to everything it touches, directly and indirectly.

**INVEST** - A checklist for stories, published by Bill Wake: independent, negotiable, valuable, estimable, small, testable.

## K

**KPI** - Key performance indicator: one of the few **metrics** that show whether an important goal is being reached. It has an owner and a reaction.

## L

**Lagging and leading indicator** - Lagging looks back at what happened (complaints last month). Leading hints at what is coming (parcels still in the
warehouse at 6 p.m.).

**Lane** - A band inside a **pool** that shows the role or department doing the tasks.

**Lead time** - All the time from the request to the result, waiting included.

## M

**Metric** - Anything that is measured regularly. Only a few metrics deserve to be a **KPI**.

**MoSCoW** - Sorting by must, should, could and won't this time.

**MVP** - Minimum viable product: the smallest version with which you can learn whether an idea is right. Not a bad first version.

## N

**Need** - The problem or opportunity behind a wish. "We want an app" is a **solution**; "parents do not know whether the form arrived" is a need.

**Net present value (NPV)** - The sum of all payments of an option, with later ones counting less. Above zero means worth it at this **discount rate**.

**Non-functional requirement** - How well the solution must work: speed, availability, security, usability. Also called quality requirement. Needs a number.

## O

**Optionality** - Whether an instance must take part in a **relationship** at all: zero allowed, or at least one.

## P

**Pareto analysis** - Sorting causes by size to see which few explain most cases. "80/20" is a rule of thumb, not a law.

**Payback period** - The time until an investment has returned its cost. It ignores everything that happens later.

**Pilot** - A small, limited start with real users that tests the riskiest **assumption** before the big decision.

**Pool** - The frame of one independent participant in **BPMN**, for example shop or customer.

**Precondition** - What must be true before a **use case** can start.

**Product backlog** - The ordered list of what is needed to improve a product. In Scrum the product owner is accountable for it.

## R

**RACI** - A matrix of tasks and people: responsible, **accountable**, consulted, informed.

**Reconciliation** - Regularly comparing the lists of two systems to find what is missing or different.

**Relationship** - A link between **entities** that can be read as a sentence in both directions: a buyer places orders, an order belongs to a buyer.

**Report** - Detailed answers at a fixed time, often for reading and archiving. Compare **dashboard**.

**Requirement** - A usable representation of a **need**. Levels: business, stakeholder, solution (functional and non-functional) and **transition**.

**Risk** - An uncertain event that would affect the goal if it happened. Described with cause, effect, likelihood and a response.

**Root cause** - A cause at the bottom of the chain that you can act on. Removing it keeps the problem from returning.

## S

**Scope** - What belongs to the change and what does not. The second list prevents more arguments than the first.

**Sequence diagram** - A **UML** diagram that shows who sends what to whom in which order. Good for finding missing answers.

**SLA** - Service level agreement: a promise about a service with numbers, for example availability or time to answer.

**Solution** - A specific way of satisfying a **need** in its **context**. Software is only one kind.

**SRS** - Software requirements specification: a precise description of the solution for those who build and test it.

**Stakeholder** - A person or group with a relationship to the change, the **need** or the **solution**.

**State machine diagram** - A **UML** diagram of the states one thing can be in and the events that move it on.

## T

**To-be** - The process or state that is proposed. Every difference from **as-is** needs a reason and an expected number.

**Traceability matrix** - A table that links goal, **requirement** and test, so that gaps can be found in both directions.

**Transition requirement** - Something needed only for the move from old to new, such as training or data transfer.

## U

**UAT** - User acceptance test: users carry out real tasks so that the business can decide whether to accept the solution.

**UML** - Unified Modeling Language: a standard for diagrams of software systems, published by the OMG.

**Use case** - The description of how an **actor** reaches a goal with a system, step by step, including everything that can go differently.

**User story** - A short reminder of one thing a person wants to achieve and why. The conversation behind it matters more than the card.

## V

**Value** - What something is worth to a **stakeholder** in a given **context**. The same feature can be valuable to one and useless to another.

## W

**Waste** - Work or waiting that does not help the customer: searching, copying, checking twice. Remove it before you automate.

**Webhook** - A message that a system sends by itself when something has happened, so that the other side does not have to keep asking.

**Workaround** - A detour people invented because the official way does not work. A valuable hint at a missing **requirement**.
