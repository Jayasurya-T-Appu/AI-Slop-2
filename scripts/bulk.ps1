# The window behind "3 - MAKE MANY VIDEOS": tick stories, press Start, and they are made one after another.
# The work itself is done by scripts/make-video.mjs. One story that fails does not stop the others.
# Windows PowerShell 5.1, plain ASCII only.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase
$Root = Split-Path $PSScriptRoot -Parent
$AppTitle = 'Make many videos'

function Show-Message($Text, $Buttons = 'OK', $Icon = 'Warning') {
    [Windows.MessageBox]::Show([string]$Text, $AppTitle, $Buttons, $Icon)
}

try {
$first = $false
$mutex = New-Object Threading.Mutex($true, 'AI-Slop-2-bulk', [ref]$first)
if (-not $first) { [void](Show-Message 'This window is already open.'); exit }

Set-Location -LiteralPath $Root
if (Test-Path 'tools\node\node.exe') { $env:PATH = "$Root\tools\node;$env:PATH" }
$node = (Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if (-not $node -or -not (Test-Path 'node_modules')) {
    [void](Show-Message 'Double-click "1 - SETUP (once)" first.'); exit
}

Add-Type -TypeDefinition @'
using System.ComponentModel;
using System.Runtime.InteropServices;
public class Story : INotifyPropertyChanged {
    public event PropertyChangedEventHandler PropertyChanged;
    void Tell(string name) { if (PropertyChanged != null) PropertyChanged(this, new PropertyChangedEventArgs(name)); }
    public string Name { get; set; }
    public string Title { get; set; }
    // Both languages of one story stand together under its name
    public string Base { get; set; }
    public string Language { get; set; }
    public string Channel { get { return Language == "English" ? "English, for BloxTales" : "Malayalam, for Power Naadu"; } }
    public string Folder { get; set; }
    string state = "", color = "#8A93A6", detail = ""; int order; bool free = true, still = true, done;
    public string State { get { return state; } set { state = value; Tell("State"); } }
    public string Color { get { return color; } set { color = value; Tell("Color"); } }
    public string Detail { get { return detail; } set { detail = value; Tell("Detail"); } }
    // 0 is not chosen, otherwise the place in the queue
    public int Order { get { return order; } set { order = value; Tell("Order"); Tell("Mark"); Tell("Chosen"); Tell("Tick"); } }
    public string Mark { get { return order > 0 ? order.ToString() : done ? "\u2713" : ""; } }
    public bool Chosen { get { return order > 0; } }
    public long Added { get; set; }
    // There is a finished video, or someone marked it by hand
    public bool Done { get { return done; } set { done = value; Tell("Done"); Tell("Mark"); Tell("Tick"); Tell("Flip"); } }
    public string Flip { get { return done ? "Unmark" : "Mark done"; } }
    // False when it was made on another PC, so there is no folder to open
    bool here = true;
    public bool Here { get { return here; } set { here = value; Tell("Here"); } }
    // Not while it is being made
    public bool Still { get { return still; } set { still = value; Tell("Still"); } }
    public bool Tick { get { return done && order == 0; } }
    public bool Free { get { return free; } set { free = value; Tell("Free"); } }
}
public static class Pc {
    [DllImport("kernel32.dll")] static extern uint SetThreadExecutionState(uint flags);
    public static void StayAwake(bool on) { SetThreadExecutionState(on ? 0x80000001u : 0x80000000u); }
}
'@ -ReferencedAssemblies System

# The graphics card is needed for the videos, so this window does not use it
[Windows.Media.RenderOptions]::ProcessRenderMode = 'SoftwareOnly'

[xml]$xaml = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="Make many videos" Width="940" Height="720" MinWidth="560" MinHeight="460"
        WindowStartupLocation="CenterScreen" Background="#14171F" Foreground="#F2F4F8"
        FontFamily="Segoe UI, Nirmala UI" FontSize="14">
  <Window.TaskbarItemInfo><TaskbarItemInfo/></Window.TaskbarItemInfo>
  <Window.Resources>
    <Style TargetType="Button">
      <Setter Property="Foreground" Value="#F2F4F8"/>
      <Setter Property="Background" Value="#2A3040"/>
      <Setter Property="Padding" Value="14,8"/>
      <Setter Property="Cursor" Value="Hand"/>
      <Setter Property="Template">
        <Setter.Value>
          <ControlTemplate TargetType="Button">
            <Border x:Name="b" Background="{TemplateBinding Background}" CornerRadius="6" Padding="{TemplateBinding Padding}" BorderThickness="2" BorderBrush="Transparent">
              <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
            </Border>
            <ControlTemplate.Triggers>
              <Trigger Property="IsMouseOver" Value="True"><Setter TargetName="b" Property="Opacity" Value="0.85"/></Trigger>
              <Trigger Property="IsKeyboardFocused" Value="True"><Setter TargetName="b" Property="BorderBrush" Value="#F2F4F8"/></Trigger>
              <Trigger Property="IsEnabled" Value="False"><Setter TargetName="b" Property="Opacity" Value="0.4"/></Trigger>
            </ControlTemplate.Triggers>
          </ControlTemplate>
        </Setter.Value>
      </Setter>
    </Style>
    <Style x:Key="Pick" TargetType="Button">
      <Setter Property="Cursor" Value="Hand"/>
      <Setter Property="HorizontalContentAlignment" Value="Stretch"/>
      <Setter Property="Template">
        <Setter.Value>
          <ControlTemplate TargetType="Button">
            <Border x:Name="b" Background="#1D222D" CornerRadius="8" Padding="14,11" BorderThickness="2" BorderBrush="#1D222D">
              <ContentPresenter/>
            </Border>
            <ControlTemplate.Triggers>
              <Trigger Property="IsMouseOver" Value="True"><Setter TargetName="b" Property="Background" Value="#242A37"/></Trigger>
              <DataTrigger Binding="{Binding Chosen}" Value="True"><Setter TargetName="b" Property="BorderBrush" Value="#F5B83D"/></DataTrigger>
              <Trigger Property="IsKeyboardFocused" Value="True"><Setter TargetName="b" Property="BorderBrush" Value="#F2F4F8"/></Trigger>
            </ControlTemplate.Triggers>
          </ControlTemplate>
        </Setter.Value>
      </Setter>
    </Style>
    <Style x:Key="Language" TargetType="CheckBox">
      <Setter Property="Foreground" Value="#F2F4F8"/>
      <Setter Property="FontWeight" Value="SemiBold"/>
      <Setter Property="Cursor" Value="Hand"/>
      <Setter Property="Margin" Value="12,0,0,0"/>
      <Setter Property="VerticalAlignment" Value="Center"/>
      <Setter Property="Template">
        <Setter.Value>
          <ControlTemplate TargetType="CheckBox">
            <StackPanel Orientation="Horizontal" Background="Transparent">
              <Border x:Name="b" Width="22" Height="22" CornerRadius="5" Background="#2A3040" BorderThickness="2" BorderBrush="#5A6478">
                <TextBlock x:Name="t" Text="&#x2713;" Foreground="#14171F" FontWeight="Bold" HorizontalAlignment="Center" VerticalAlignment="Center" Visibility="Collapsed"/>
              </Border>
              <ContentPresenter Margin="8,0,0,0" VerticalAlignment="Center"/>
            </StackPanel>
            <ControlTemplate.Triggers>
              <Trigger Property="IsChecked" Value="True">
                <Setter TargetName="b" Property="Background" Value="#F5B83D"/>
                <Setter TargetName="b" Property="BorderBrush" Value="#F5B83D"/>
                <Setter TargetName="t" Property="Visibility" Value="Visible"/>
              </Trigger>
              <Trigger Property="IsKeyboardFocused" Value="True"><Setter TargetName="b" Property="BorderBrush" Value="#F2F4F8"/></Trigger>
              <Trigger Property="IsEnabled" Value="False"><Setter Property="Opacity" Value="0.4"/></Trigger>
            </ControlTemplate.Triggers>
          </ControlTemplate>
        </Setter.Value>
      </Setter>
    </Style>
  </Window.Resources>
  <DockPanel Margin="22">
    <DockPanel DockPanel.Dock="Top" Margin="0,0,0,14">
      <StackPanel DockPanel.Dock="Right" Orientation="Horizontal" VerticalAlignment="Center">
        <Button x:Name="Update" Content="Update" ToolTip="Get the newest stories from GitHub"/>
        <Button x:Name="AllNew" Content="Choose all new" Margin="8,0,0,0"/>
        <Button x:Name="Refresh" Content="Refresh" Margin="8,0,0,0"/>
      </StackPanel>
      <StackPanel>
        <TextBlock Text="Choose the stories" FontSize="22" FontWeight="SemiBold"/>
        <TextBlock x:Name="Count" Foreground="#5CCB8A" FontWeight="SemiBold" Margin="0,2,0,0"/>
        <TextBlock Text="They are made in the order you click them." Foreground="#A3ACBD" Margin="0,2,0,0" TextWrapping="Wrap"/>
      </StackPanel>
    </DockPanel>
    <DockPanel DockPanel.Dock="Top" Margin="0,0,0,12">
      <Button x:Name="Sort" DockPanel.Dock="Right" Content="Latest first" ToolTip="Click to turn the order around"/>
      <StackPanel Orientation="Horizontal">
        <Button x:Name="ShowAll" Content="All"/>
        <Button x:Name="ShowOpen" Content="Not done" Margin="8,0,0,0"/>
        <Button x:Name="ShowDone" Content="Done" Margin="8,0,0,0"/>
        <TextBlock Text="Make" Foreground="#A3ACBD" VerticalAlignment="Center" Margin="22,0,0,0"/>
        <CheckBox x:Name="Malayalam" Content="Malayalam (Power Naadu)" IsChecked="True" Style="{StaticResource Language}" ToolTip="Show and make the Malayalam videos"/>
        <CheckBox x:Name="English" Content="English (BloxTales)" IsChecked="True" Style="{StaticResource Language}" ToolTip="Show and make the English videos"/>
      </StackPanel>
    </DockPanel>
    <Border DockPanel.Dock="Bottom" Background="#1D222D" CornerRadius="8" Padding="16" Margin="0,14,0,0">
      <DockPanel>
        <StackPanel DockPanel.Dock="Right" Orientation="Horizontal" VerticalAlignment="Center" Margin="16,0,0,0">
          <Button x:Name="Stop" Content="Stop" Background="#7A2E35" Visibility="Collapsed"/>
          <Button x:Name="Start" Content="Start" Background="#F5B83D" Foreground="#14171F" FontWeight="SemiBold" Padding="26,10"/>
        </StackPanel>
        <StackPanel VerticalAlignment="Center">
          <TextBlock x:Name="Now" FontWeight="SemiBold" TextTrimming="CharacterEllipsis"/>
          <ProgressBar x:Name="Bar" Height="8" Margin="0,8,0,6" Maximum="100" Background="#2A3040" Foreground="#F5B83D" BorderThickness="0" Visibility="Collapsed"/>
          <TextBlock x:Name="Note" Foreground="#A3ACBD" TextWrapping="Wrap"/>
        </StackPanel>
      </DockPanel>
    </Border>
    <ScrollViewer VerticalScrollBarVisibility="Auto" Focusable="False">
      <ItemsControl x:Name="Rows" Focusable="False">
        <ItemsControl.GroupStyle>
          <GroupStyle>
            <GroupStyle.HeaderTemplate>
              <DataTemplate>
                <TextBlock Text="{Binding Name}" Foreground="#F2F4F8" FontWeight="SemiBold" FontSize="15" Margin="2,8,0,6"/>
              </DataTemplate>
            </GroupStyle.HeaderTemplate>
          </GroupStyle>
        </ItemsControl.GroupStyle>
        <ItemsControl.ItemTemplate>
          <DataTemplate>
            <Grid Margin="0,0,0,8">
              <Grid.ColumnDefinitions><ColumnDefinition/><ColumnDefinition Width="Auto"/><ColumnDefinition Width="Auto"/></Grid.ColumnDefinitions>
              <Button Style="{StaticResource Pick}" IsEnabled="{Binding Free}" Tag="pick" AutomationProperties.Name="{Binding Name}">
                <Grid>
                  <Grid.ColumnDefinitions><ColumnDefinition Width="Auto"/><ColumnDefinition/><ColumnDefinition Width="Auto"/></Grid.ColumnDefinitions>
                  <Border Width="28" Height="28" CornerRadius="6" VerticalAlignment="Center">
                    <Border.Style><Style TargetType="Border">
                      <Setter Property="Background" Value="#2A3040"/>
                      <Setter Property="TextElement.Foreground" Value="#F5B83D"/>
                      <Style.Triggers><DataTrigger Binding="{Binding Tick}" Value="True">
                        <Setter Property="Background" Value="#5CCB8A"/>
                        <Setter Property="TextElement.Foreground" Value="#14171F"/>
                      </DataTrigger></Style.Triggers>
                    </Style></Border.Style>
                    <TextBlock Text="{Binding Mark}" FontWeight="Bold" HorizontalAlignment="Center" VerticalAlignment="Center"/>
                  </Border>
                  <StackPanel Grid.Column="1" Margin="14,0" VerticalAlignment="Center">
                    <TextBlock Text="{Binding Channel}" Foreground="#F2F4F8" FontWeight="SemiBold" TextTrimming="CharacterEllipsis"/>
                    <TextBlock Text="{Binding Title}" Foreground="#A3ACBD" TextTrimming="CharacterEllipsis"/>
                    <TextBlock Text="{Binding Detail}" Foreground="#A3ACBD" TextWrapping="Wrap" FontSize="12.5">
                      <TextBlock.Style><Style TargetType="TextBlock"><Style.Triggers>
                        <Trigger Property="Text" Value=""><Setter Property="Visibility" Value="Collapsed"/></Trigger>
                      </Style.Triggers></Style></TextBlock.Style>
                    </TextBlock>
                  </StackPanel>
                  <TextBlock Grid.Column="2" Text="{Binding State}" Foreground="{Binding Color}" FontWeight="SemiBold" VerticalAlignment="Center"/>
                </Grid>
              </Button>
              <Button Grid.Column="1" Content="{Binding Flip}" IsEnabled="{Binding Still}" Tag="flip" Width="98" Padding="4,8" Margin="8,0,0,0" ToolTip="Set the done mark by hand"/>
              <Button Grid.Column="2" Content="Folder" Tag="folder" IsEnabled="{Binding Here}" Margin="8,0,0,0" ToolTip="Open the folder of this story"/>
            </Grid>
          </DataTemplate>
        </ItemsControl.ItemTemplate>
      </ItemsControl>
    </ScrollViewer>
  </DockPanel>
</Window>
'@
$window = [Windows.Markup.XamlReader]::Load((New-Object Xml.XmlNodeReader $xaml))
$ui = @{}
foreach ($name in 'Update', 'AllNew', 'Refresh', 'Count', 'Sort', 'ShowAll', 'ShowOpen', 'ShowDone', 'Malayalam', 'English', 'Rows', 'Now', 'Bar', 'Note', 'Start', 'Stop') { $ui[$name] = $window.FindName($name) }

$rows = New-Object 'Collections.ObjectModel.ObservableCollection[Story]'
$view = [Windows.Data.CollectionViewSource]::GetDefaultView($rows)
$ui.Rows.ItemsSource = $view
$show = @{ What = 'ShowAll'; Latest = $true }
$view.Filter = [Predicate[object]] {
    param($story)
    $ui[$story.Language].IsChecked -and ($show.What -eq 'ShowAll' -or $story.Done -eq ($show.What -eq 'ShowDone'))
}
$view.GroupDescriptions.Add((New-Object Windows.Data.PropertyGroupDescription 'Base'))
$colors = @{ new = '#F5B83D'; ready = '#5CCB8A'; bad = '#FF8088'; busy = '#6FB6FF'; quiet = '#A3ACBD' }
# What runs now: program, story, log, and how each story of this round ended (name -> made or not)
$run = @{ On = $false; Program = $null; Story = $null; Log = ''; From = $null; Results = @{}; Had = $false }

function Set-State($Story, $Text, $Color, $Detail = '') {
    $Story.State = $Text; $Story.Color = $colors[$Color]; $Story.Detail = $Detail
}

function Read-Log($Path) {
    if (-not (Test-Path -LiteralPath $Path)) { return '' }
    $file = [IO.File]::Open($Path, 'Open', 'Read', 'ReadWrite, Delete')
    try { (New-Object IO.StreamReader($file, [Text.Encoding]::UTF8)).ReadToEnd() } finally { $file.Dispose() }
}

function Update-View {
    foreach ($name in 'ShowAll', 'ShowOpen', 'ShowDone') {
        $on = $name -eq $show.What
        $ui[$name].Background = if ($on) { '#F2F4F8' } else { '#2A3040' }
        $ui[$name].Foreground = if ($on) { '#14171F' } else { '#F2F4F8' }
    }
    $ui.Sort.Content = if ($show.Latest) { 'Latest first' } else { 'Oldest first' }
    $way = if ($show.Latest) { 'Descending' } else { 'Ascending' }
    $view.SortDescriptions.Clear()
    # Stories that came together are sorted by their number
    foreach ($by in 'Added', 'Base') { $view.SortDescriptions.Add((New-Object ComponentModel.SortDescription $by, $way)) }
    $view.SortDescriptions.Add((New-Object ComponentModel.SortDescription 'Language', 'Descending')) # Malayalam, then English
    $view.Refresh()
}

function Set-Mark($Story) {
    if (-not $Story.Still) { return }
    $done = -not $Story.Done
    New-Item -ItemType Directory -Force -Path "$($Story.Folder)\sound" | Out-Null
    [IO.File]::WriteAllText("$($Story.Folder)\sound\marked.txt", $(if ($done) { 'done' } else { 'not done' }))
    $Story.Done = $done
    if ($done) { $Story.Order = 0; Set-State $Story 'Done' 'ready' 'Marked as done by hand.' }
    elseif ($Story.Free) { Set-State $Story 'New' 'new' }
    else { Set-State $Story 'Not complete' 'bad' 'Files are missing. Press Update.' }
    Update-Order
    $view.Refresh()
}

function Update-Order {
    $place = 0
    $ui.Count.Text = "$(@($rows | Where-Object Done).Count) of $($rows.Count) done"
    foreach ($story in @($rows | Where-Object { $_.Order -gt 0 } | Sort-Object Order)) { $place++; $story.Order = $place }
    if (-not $run.On) {
        $ui.Start.IsEnabled = $place -gt 0
        $ui.Start.Content = if ($place -gt 1) { "Start $place videos" } else { 'Start' }
    }
}

function Switch-Story($Story) {
    if ($Story.Free) {
        $Story.Order = if ($Story.Order -gt 0) { 0 } else { 1000 }
        Update-Order
    }
}

# What is not ticked is not made, so nothing hidden stays in the queue
function Set-Language {
    foreach ($story in $rows) { if (-not $ui[$story.Language].IsChecked -and $story.Still) { $story.Order = 0 } }
    Update-Order
    $view.Refresh()
}

function Update-List {
    $ask = New-Object Diagnostics.ProcessStartInfo $node, 'scripts/make-video.mjs --list'
    $ask.WorkingDirectory = $Root; $ask.UseShellExecute = $false; $ask.CreateNoWindow = $true
    $ask.RedirectStandardOutput = $true; $ask.RedirectStandardError = $true
    $ask.StandardOutputEncoding = [Text.Encoding]::UTF8; $ask.StandardErrorEncoding = [Text.Encoding]::UTF8
    $program = [Diagnostics.Process]::Start($ask)
    $problem = $program.StandardError.ReadToEndAsync()
    $text = $program.StandardOutput.ReadToEnd()
    $program.WaitForExit()
    if ($program.ExitCode) { [void](Show-Message "The stories cannot be read.`n`n$text$($problem.Result)"); return }
    $rows.Clear()
    $found = $text | ConvertFrom-Json
    foreach ($item in @($found | Where-Object { $_.state -ne 'finished' } | Sort-Object name)) {
        $story = New-Object Story
        $story.Name = $item.name; $story.Title = $item.title; $story.Folder = "$Root\stories\$($item.name)"
        switch ($item.state) {
            'new' { Set-State $story 'New' 'new' }
            'ready' {
                $when = if ($item.made) { ([datetime]$item.made).ToLocalTime().ToString('d MMM, HH:mm', [Globalization.CultureInfo]::InvariantCulture) }
                $detail = if ($item.elsewhere) { 'Made on the other PC. Nothing to do here.' } elseif ($item.marked) { 'Marked as done by hand.' } else { "Made $when" }
                if ($item.edited) { $detail += '. The story was edited after that.' }
                Set-State $story 'Done' 'ready' $detail
                $story.Done = $true
                $story.Free = -not $item.missing
                if ($item.elsewhere) { $story.Here = $false; $story.Still = $false }
            }
            default { Set-State $story 'Not complete' 'bad' "$($item.missing) is missing. Press Update."; $story.Free = $false }
        }
        $story.Base = $item.story
        $story.Language = if ($item.language -eq 'en') { 'English' } else { 'Malayalam' }
        # A new language brings an older story back to the top
        $story.Added = ($found | Where-Object { $_.story -eq $item.story } | Measure-Object added -Maximum).Maximum
        $rows.Add($story)
    }
    Update-View
    $ui.Now.Text = if ($rows.Count) { 'Ready to start' } else { 'There is no story yet' }
    $ui.Note.Text = if ($rows.Count) { 'Close games and browsers first. You can leave the PC alone, it stays awake.' } else { 'Press Update to get the newest stories.' }
    Update-Order
}

function Start-Next {
    $story = $rows | Where-Object { $_.Order -gt 0 } | Sort-Object Order | Select-Object -First 1
    if (-not $story) { Complete-Round; return }
    New-Item -ItemType Directory -Force "$Root\out\bulk" | Out-Null
    $run.Story = $story
    $run.Log = "$Root\out\bulk\$($story.Name).txt"
    $run.From = Get-Date
    $story.Free = $false
    $story.Still = $false
    $run.Had = $story.Done
    $story.Done = $false
    Set-State $story 'Working' 'busy'
    $ui.Bar.Value = 0
    $ui.Note.Text = 'Starting'
    $options = @{
        FilePath = $node; ArgumentList = "scripts/make-video.mjs `"$($story.Name)`" --app"; WorkingDirectory = $Root
        RedirectStandardOutput = $run.Log; RedirectStandardError = "$($run.Log).errors"
        WindowStyle = 'Hidden'; PassThru = $true
    }
    $run.Program = Start-Process @options
    [void]$run.Program.Handle # without this, Windows PowerShell forgets the exit code
}

function Update-Progress {
    $story = $run.Story
    $log = Read-Log $run.Log
    $waiting = @($rows | Where-Object { $_.Order -gt 0 }).Count - 1
    $after = if ($waiting -gt 0) { ", then $waiting more" } else { '' }
    $ui.Now.Text = "$($story.Base), $($story.Language)$after"
    $step = [regex]::Matches($log, '(?m)^@step (\d+) (\d+) (.*?)\r?$') | Select-Object -Last 1
    if (-not $step) { return }
    $bar = [regex]::Matches($log.Substring($step.Index), '(?m)^@bar (\d+) (.*?)\r?$') | Select-Object -Last 1
    $share = if ($bar) { [int]$bar.Groups[1].Value } else { 0 }
    $note = if ($bar) { $bar.Groups[2].Value.Trim() } else { '' }
    $ui.Bar.Value = $share
    $ui.Note.Text = "Step $($step.Groups[1].Value) of $($step.Groups[2].Value): $($step.Groups[3].Value), $share%" + $(if ($note) { "  ($note)" })
    $window.TaskbarItemInfo.ProgressValue = $share / 100
}

function Complete-Story {
    $story = $run.Story
    $run.Program.WaitForExit()
    $code = $run.Program.ExitCode
    $log = Read-Log $run.Log
    $minutes = [Math]::Max(1, [Math]::Round(((Get-Date) - $run.From).TotalMinutes))
    if ($code -eq 0) {
        $warnings = @([regex]::Matches($log, '(?m)^@warn (.*?)\r?$') | ForEach-Object { $_.Groups[1].Value })
        $story.Done = $true
        Set-State $story 'Done' 'ready' (@("Made in $minutes min.") + $warnings -join ' ')
    }
    else {
        $story.Done = $run.Had # the earlier video is still there
        $lines = @(($log + "`n" + (Read-Log "$($run.Log).errors")) -split '\r?\n' | Where-Object { $_.Trim() -and $_ -notmatch '^@' })
        Set-State $story 'Not made' 'bad' (($lines | Select-Object -Last 4) -join "`n")
    }
    $run.Results[$story.Name] = $code -eq 0
    $run.Program = $null; $run.Story = $null
    $story.Order = 0
    $story.Free = $true
    $story.Still = $true
    Update-Order
    $view.Refresh()
}

function Set-Running($On) {
    $run.On = $On
    [Pc]::StayAwake($On)
    $ui.Start.Visibility = if ($On) { 'Collapsed' } else { 'Visible' }
    $ui.Stop.Visibility = if ($On) { 'Visible' } else { 'Collapsed' }
    $ui.Bar.Visibility = $ui.Stop.Visibility
    $ui.Refresh.IsEnabled = -not $On
    $ui.Update.IsEnabled = -not $On
    $window.TaskbarItemInfo.ProgressState = if ($On) { 'Normal' } else { 'None' }
    if ($On) { $timer.Start() } else { $timer.Stop() }
    Update-Order
}

function Complete-Round {
    Set-Running $false
    $made = @($run.Results.Values | Where-Object { $_ }).Count
    $failed = $run.Results.Count - $made
    $ui.Now.Text = "Finished: $made made" + $(if ($failed) { ", $failed not made" })
    $ui.Note.Text = if ($failed) { 'Send a picture of this window. The full text is in out\bulk.' } else { 'Press Folder to see the video, the cover and the text for the post.' }
    [Media.SystemSounds]::Asterisk.Play()
}

function Stop-Round {
    $program = $run.Program
    if ($program -and -not $program.HasExited) {
        # Also ends the voice, cover and drawing programs that belong to it
        Start-Process taskkill.exe "/PID $($program.Id) /T /F" -WindowStyle Hidden -Wait
    }
    if ($run.Story) { Set-State $run.Story 'Stopped' 'quiet' 'Press Start to make it again. Voices that are done are kept.'; $run.Story.Free = $true; $run.Story.Still = $true; $run.Story.Done = $run.Had }
    $run.Program = $null; $run.Story = $null
    Set-Running $false
    $ui.Now.Text = 'Stopped'
    $ui.Note.Text = 'Press Start to go on.'
}

# Git itself, or the one inside GitHub Desktop
function Find-Git {
    $git = (Get-Command git.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
    if ($git) { return $git }
    Get-ChildItem "$env:LOCALAPPDATA\GitHubDesktop\app-*\resources\app\git\cmd\git.exe" -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName
}

function Get-FileMark($Path) { (Get-FileHash -LiteralPath "$Root\$Path").Hash }

$pull = @{ Program = $null; Script = ''; Packages = ''; Names = @() }
$pullTimer = New-Object Windows.Threading.DispatcherTimer
$pullTimer.Interval = [TimeSpan]::FromMilliseconds(300)

function Set-Updating($On) {
    foreach ($name in 'Update', 'AllNew', 'Refresh', 'Rows', 'Malayalam', 'English', 'Start') { $ui[$name].IsEnabled = -not $On }
    if ($On) { $pullTimer.Start() } else { $pullTimer.Stop(); $pull.Program = $null; Update-Order }
}

function Start-Update {
    $git = Find-Git
    if (-not $git) { [void](Show-Message 'Git was not found on this PC. Use GitHub Desktop: press "Fetch origin", then "Pull".'); return }
    New-Item -ItemType Directory -Force "$Root\out\bulk" | Out-Null
    $pull.Script = Get-FileMark 'scripts\bulk.ps1'
    $pull.Packages = Get-FileMark 'package-lock.json'
    $pull.Names = @($rows | ForEach-Object Name)
    # Never wait for a password that nobody can see
    $env:GIT_TERMINAL_PROMPT = '0'; $env:GCM_INTERACTIVE = 'never'
    # Only moves forward: work that was changed on this PC is never overwritten
    $options = @{
        FilePath = $git; ArgumentList = 'pull --ff-only'; WorkingDirectory = $Root; WindowStyle = 'Hidden'; PassThru = $true
        RedirectStandardOutput = "$Root\out\bulk\update.log"; RedirectStandardError = "$Root\out\bulk\update-errors.log"
    }
    $pull.Program = Start-Process @options
    [void]$pull.Program.Handle
    $ui.Now.Text = 'Getting the newest stories'
    $ui.Note.Text = 'This needs the internet.'
    Set-Updating $true
}

function Complete-Update {
    $pull.Program.WaitForExit()
    $code = $pull.Program.ExitCode
    Set-Updating $false
    if ($code) {
        $ui.Now.Text = 'Not updated'
        $ui.Note.Text = 'Nothing was changed. Use GitHub Desktop, or send a picture of the message.'
        [void](Show-Message "The update did not work. Nothing was changed.`n`n$(Read-Log "$Root\out\bulk\update-errors.log")")
        return
    }
    if ($pull.Packages -ne (Get-FileMark 'package-lock.json')) {
        [void](Show-Message 'Updated. The video program changed too: close this window and double-click "1 - SETUP (once)" again.' 'OK' 'Information')
        $window.Close(); return
    }
    if ($pull.Script -ne (Get-FileMark 'scripts\bulk.ps1')) {
        [void](Show-Message 'Updated. This window changed too, so please open it again.' 'OK' 'Information')
        $window.Close(); return
    }
    Update-List
    $new = @($rows | Where-Object { $_.Name -notin $pull.Names }).Count
    $ui.Now.Text = if ($new -eq 1) { 'Updated: 1 new story' } elseif ($new) { "Updated: $new new stories" }
    elseif ((Read-Log "$Root\out\bulk\update.log") -match 'Already up to date') { 'You already have the newest stories' }
    else { 'Updated' }
}

$pullTimer.Add_Tick({
    try { if ($pull.Program -and $pull.Program.HasExited) { Complete-Update } }
    catch { $problem = $_; Set-Updating $false; [void](Show-Message $problem) }
})

function Invoke-Safely($Action) {
    try { & $Action } catch { [void](Show-Message "$_`n`n$($_.ScriptStackTrace)") }
}

$timer = New-Object Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromMilliseconds(500)
$timer.Add_Tick({
    try {
        if (-not $run.Program) { return }
        if ($run.Program.HasExited) { Complete-Story; Start-Next } else { Update-Progress }
    }
    catch { $timer.Stop(); $problem = $_; Stop-Round; [void](Show-Message $problem) }
})

$ui.Rows.AddHandler([Windows.Controls.Primitives.ButtonBase]::ClickEvent, [Windows.RoutedEventHandler] {
    param($from, $click)
    Invoke-Safely {
        $button = $click.OriginalSource
        if ($button.Tag -eq 'pick') { Switch-Story $button.DataContext }
        elseif ($button.Tag -eq 'flip') { Set-Mark $button.DataContext }
        elseif ($button.Tag -eq 'folder') { Start-Process explorer.exe "`"$($button.DataContext.Folder)`"" }
    }
})
$ui.AllNew.Add_Click({ Invoke-Safely {
    foreach ($story in @($view)) {
        if ($story.Free -and $story.Order -eq 0 -and $story.State -eq 'New') { $story.Order = 1000; Update-Order }
    }
} })
$ui.Update.Add_Click({ Invoke-Safely { Start-Update } })
$ui.Sort.Add_Click({ Invoke-Safely { $show.Latest = -not $show.Latest; Update-View } })
foreach ($name in 'ShowAll', 'ShowOpen', 'ShowDone') {
    $ui[$name].Add_Click({ param($button) Invoke-Safely { $show.What = $button.Name; Update-View } })
}
foreach ($name in 'Malayalam', 'English') { $ui[$name].Add_Click({ Invoke-Safely { Set-Language } }) }
$ui.Refresh.Add_Click({ Invoke-Safely { Update-List } })
$ui.Start.Add_Click({ Invoke-Safely { $run.Results = @{}; Set-Running $true; Start-Next } })
$ui.Stop.Add_Click({ Invoke-Safely {
    if ((Show-Message 'Stop now? The story that is being made has to be started again.' 'YesNo' 'Question') -eq 'Yes' -and $run.On) { Stop-Round }
} })
$window.Add_Closing({
    param($from, $closing)
    if ($pull.Program) { $closing.Cancel = $true; return } # a pull takes seconds
    if (-not $run.On) { return }
    if ((Show-Message 'Videos are still being made. Stop and close?' 'YesNo' 'Question') -eq 'Yes') { if ($run.On) { Stop-Round } } else { $closing.Cancel = $true }
})

Update-List
[void]$window.ShowDialog()
}
catch { [void](Show-Message "$_`n`n$($_.ScriptStackTrace)") }
