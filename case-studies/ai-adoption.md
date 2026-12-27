# AI enablement: from certification to daily use

**The question:** If people finish an AI program, how do we know whether they use what they learned?

In my engineering enablement work, I reported **700+ people certified** and **about a 45% lift in daily AI use**. Those figures answer different questions. Certification tells me how many people met a learning standard. Daily use tells me whether a behavior is showing up at work. Neither tells me whether the work improved.

Source: [my public profile](https://github.com/sanjeevsingh1122/sanjeevsingh1122#what-i-work-on). The exercise below uses fictional data, not company records or a reconstruction of that lift.

## Worked example: should we expand the pilot?

Suppose a team introduces an AI-assisted release note exercise. Each day, count each eligible editor who drafts a note with the approved tool once. Compare two similar release days.

| Signal | Before | After |
| --- | ---: | ---: |
| Eligible editors | 80 | 80 |
| Active editors | 32 | 52 |
| Adoption | 40% | 65% |
| Sampled notes with every claim supported | 9 of 10 | 7 of 10 |

Adoption increased by **25 percentage points**. Relative to the original 40%, that's **62.5% growth**. Calling it a 25% increase would understate the change. Calling it a productivity gain would go beyond the evidence.

## What I would do next

I would pause expansion and examine the unsupported claims. Ten notes per period is a small sample, so the drop is a reason to investigate, not proof that the tool caused it.

1. Give pairs a fictional source note: “Desktop editors can export CSV. Mobile is still in testing.”
2. Ask them to flag the unsupported promise in “CSV export is available to everyone on all devices,” then rewrite the sentence.
3. Repeat with a different feature and no coaching. Have a second reviewer check the claims against the source.
4. Sample the next comparable release using the same selection rule. Review quality alongside usage before expanding.

**Try it:** Open the [Learning Lab](../README.md#learning-lab) with the default counts, then change follow-up eligibility to 104. The same 52 active users now represent 50% adoption, not 65%. Record what changed using the [adoption review template](../templates/adoption-review.txt).
