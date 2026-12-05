# Developer terminal

The terminal is a browser-local interface to the portfolio. It has a fixed command allowlist and renders output through text nodes and ordinary anchors. It never executes arbitrary code. History is held in memory for the current page.

| Commands | Behavior |
| --- | --- |
| `help`, `whoami`, `about`, `skills` | Command help and the portfolio’s identity, introduction and categorized skills |
| `projects`, `project grocerygenie`, `project sheetmind`, `project spendwise`, `project todosphere` | Featured names, summary and stack with the repository link |
| `experience`, `education` | Published work and education text |
| `architecture`, `pipeline` | Focus the corresponding explorer section |
| `contact`, `github`, `resume` | Contact links and resume availability |
| `theme dark`, `theme light`, `theme system` | The same preference used by the navigation |
| `clear`, `history` | Clear visible output and list the last 20 commands |
| `ls`, `pwd` | List portfolio sections and show the logical `/portfolio` root |
| `date`, `echo` | Local browser date and literal text |

Enter runs a command. Up and Down recall input while preserving the current draft. A forward Tab completes a unique prefix, including project names or themes. Another Tab moves to the Run button. Shortcuts run common commands by click or keyboard. Focusable links remain in the scrollable output log.
