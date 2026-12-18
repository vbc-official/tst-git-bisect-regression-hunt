<#
.SYNOPSIS
PowerShell runner for standalone skill repository tst-git-bisect-regression-hunt.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/tst-git-bisect-regression-hunt'
)

$ErrorActionPreference = 'Stop'
$SkillId = '113'
$SkillSlug = 'tst-git-bisect-regression-hunt'
$RepoUrl = 'https://github.com/vbc-official/tst-git-bisect-regression-hunt.git'

$RequiredInputs = @(
    @{ Field = 'Known Bad Ref'; Detail = 'Commit SHA, branch, or tag where the bug is confirmed present (usually `HEAD`).' },
    @{ Field = 'Known Good Ref'; Detail = 'Earlier commit SHA or release tag where the behavior is confirmed working.' },
    @{ Field = 'Reproduction Check'; Detail = 'Deterministic command or test that exits 0 on pass and non-zero on fail.' },
    @{ Field = 'Build/Setup Command'; Detail = 'Any compile, install, or migration step needed per checked-out commit.' }
)
$Checklist = @(
    'Verified good and bad boundary commits.',
    'Automated bisect check script handling unbuildable commits with exit 125.',
    'Exact culprit commit SHA and `git show` root-cause explanation.',
    '`git bisect reset` executed and working tree restored.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Pinpointing Exact Regression Commits Using Automated Git Bisect'
            Category = 'Testing, Debugging & Quality'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
