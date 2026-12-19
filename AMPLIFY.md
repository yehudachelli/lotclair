# A static build for Amplify

A buyer can compare two complete orders by opening one link. The sample uses fictional supplier names, prices and terms. A price entered by a buyer never becomes part of that link.

## Development record

On December 19, 2026 the AWS Amplify skill was installed locally in the project from the [Agent Toolkit for AWS](https://github.com/aws/agent-toolkit-for-aws/tree/2811a318fb6df2d47f7c39f0126e1937d3ed64ec/plugins/aws-core/skills/aws-amplify). The project used a local copy of the skill directory in line with the [AWS installation guide](https://github.com/aws/agent-toolkit-for-aws/blob/main/skills/README.md). The toolkit is a development resource and is excluded from this distribution.

The getting-started and deployment guides informed three decisions.

1. Build ahead of time with Node and serve only the generated public directory. The browser handles whole packs, order minimums, shipping costs and the supplier limit. No compute service needs to see the quotes.
2. Use the URL fragments `#cent-en` and `#cent-fr` for the interactive comparison. Both languages use the same entry point without a rewrite rule. The browser reads the fragment locally.
3. Reject extra files in the deployment folder. The release test checks that the single page can be reproduced from source, has no network dependencies and blocks outgoing form submissions.

## Delivery

Run the build and checks in the README. For manual deployment the ZIP must contain only `index.html` at its root. On an initialized Amplify Gen 3 app the prebuilt input is `public`. Check the account, plan, region and app before deployment. The source directory contains development files and must stay outside the hosting root.

## How to check the result

Open the English comparison in a fresh browser. Pick €1.24, then open the €2,391.70 plan. The alternative costs €2,420.18. Undo returns to the starting basket. Try the French comparison and check that the difference remains €28.48. No account is needed in the app and no order is submitted.
