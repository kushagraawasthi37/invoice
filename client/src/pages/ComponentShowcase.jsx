import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious
} from "@/components/ui/carousel";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger
} from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger
} from "@/components/ui/menubar";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "@/components/ui/pagination";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip";
import { useTheme } from "@/contexts/ThemeContext";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import {
  AlertCircle,
  CalendarIcon,
  Check,
  Clock,
  Moon,
  Sun,
  X
} from "lucide-react";
import { useState } from "react";
import { toast as sonnerToast } from "sonner";
import { AIChatBox } from "@/components/AIChatBox";
function ComponentsShowcase() {
  const { theme, toggleTheme } = useTheme();
  const [date, setDate] = useState(/* @__PURE__ */ new Date());
  const [datePickerDate, setDatePickerDate] = useState();
  const [selectedFruits, setSelectedFruits] = useState([]);
  const [progress, setProgress] = useState(33);
  const [currentPage, setCurrentPage] = useState(2);
  const [openCombobox, setOpenCombobox] = useState(false);
  const [selectedFramework, setSelectedFramework] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [dialogInput, setDialogInput] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: "system", content: "You are a helpful assistant." }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const handleDialogSubmit = () => {
    console.log("Dialog submitted with value:", dialogInput);
    sonnerToast.success("Submitted successfully", {
      description: `Input: ${dialogInput}`
    });
    setDialogInput("");
    setDialogOpen(false);
  };
  const handleDialogKeyDown = (e) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleDialogSubmit();
    }
  };
  const handleChatSend = (content) => {
    const newMessages = [...chatMessages, { role: "user", content }];
    setChatMessages(newMessages);
    setIsChatLoading(true);
    setTimeout(() => {
      const aiResponse = {
        role: "assistant",
        content: `This is a **demo response**. In a real app, you would call a tRPC mutation here:

\`\`\`typescript
const chatMutation = trpc.ai.chat.useMutation({
  onSuccess: (response) => {
    setChatMessages(prev => [...prev, {
      role: "assistant",
      content: response.choices[0].message.content
    }]);
  }
});

chatMutation.mutate({ messages: newMessages });
\`\`\`

Your message was: "${content}"`
      };
      setChatMessages([...newMessages, aiResponse]);
      setIsChatLoading(false);
    }, 1500);
  };
  return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen bg-background text-foreground" }, /* @__PURE__ */ React.createElement("main", { className: "container max-w-6xl mx-auto" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-2 justify-between flex" }, /* @__PURE__ */ React.createElement("h2", { className: "text-3xl font-bold tracking-tight mb-6" }, "Shadcn/ui Component Library"), /* @__PURE__ */ React.createElement(Button, { variant: "outline", size: "icon", onClick: toggleTheme }, theme === "light" ? /* @__PURE__ */ React.createElement(Moon, { className: "h-5 w-5" }) : /* @__PURE__ */ React.createElement(Sun, { className: "h-5 w-5" }))), /* @__PURE__ */ React.createElement("div", { className: "space-y-12" }, /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Text Colors"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-3" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mb-1" }, "Foreground (Default)"), /* @__PURE__ */ React.createElement("p", { className: "text-foreground text-lg" }, "Default text color for main content")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mb-1" }, "Muted Foreground"), /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground text-lg" }, "Muted text for secondary information")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mb-1" }, "Primary"), /* @__PURE__ */ React.createElement("p", { className: "text-primary text-lg font-medium" }, "Primary brand color text")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mb-1" }, "Secondary Foreground"), /* @__PURE__ */ React.createElement("p", { className: "text-secondary-foreground text-lg" }, "Secondary action text color"))), /* @__PURE__ */ React.createElement("div", { className: "space-y-3" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mb-1" }, "Accent Foreground"), /* @__PURE__ */ React.createElement("p", { className: "text-accent-foreground text-lg" }, "Accent text for emphasis")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mb-1" }, "Destructive"), /* @__PURE__ */ React.createElement("p", { className: "text-destructive text-lg font-medium" }, "Error or destructive action text")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mb-1" }, "Card Foreground"), /* @__PURE__ */ React.createElement("p", { className: "text-card-foreground text-lg" }, "Text color on card backgrounds")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mb-1" }, "Popover Foreground"), /* @__PURE__ */ React.createElement("p", { className: "text-popover-foreground text-lg" }, "Text color in popovers"))))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Color Combinations"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-primary text-primary-foreground rounded-lg p-4" }, /* @__PURE__ */ React.createElement("p", { className: "font-medium mb-1" }, "Primary"), /* @__PURE__ */ React.createElement("p", { className: "text-sm opacity-90" }, "Primary background with foreground text")), /* @__PURE__ */ React.createElement("div", { className: "bg-secondary text-secondary-foreground rounded-lg p-4" }, /* @__PURE__ */ React.createElement("p", { className: "font-medium mb-1" }, "Secondary"), /* @__PURE__ */ React.createElement("p", { className: "text-sm opacity-90" }, "Secondary background with foreground text")), /* @__PURE__ */ React.createElement("div", { className: "bg-muted text-muted-foreground rounded-lg p-4" }, /* @__PURE__ */ React.createElement("p", { className: "font-medium mb-1" }, "Muted"), /* @__PURE__ */ React.createElement("p", { className: "text-sm opacity-90" }, "Muted background with foreground text")), /* @__PURE__ */ React.createElement("div", { className: "bg-accent text-accent-foreground rounded-lg p-4" }, /* @__PURE__ */ React.createElement("p", { className: "font-medium mb-1" }, "Accent"), /* @__PURE__ */ React.createElement("p", { className: "text-sm opacity-90" }, "Accent background with foreground text")), /* @__PURE__ */ React.createElement("div", { className: "bg-destructive text-destructive-foreground rounded-lg p-4" }, /* @__PURE__ */ React.createElement("p", { className: "font-medium mb-1" }, "Destructive"), /* @__PURE__ */ React.createElement("p", { className: "text-sm opacity-90" }, "Destructive background with foreground text")), /* @__PURE__ */ React.createElement("div", { className: "bg-card text-card-foreground rounded-lg p-4 border" }, /* @__PURE__ */ React.createElement("p", { className: "font-medium mb-1" }, "Card"), /* @__PURE__ */ React.createElement("p", { className: "text-sm opacity-90" }, "Card background with foreground text")), /* @__PURE__ */ React.createElement("div", { className: "bg-popover text-popover-foreground rounded-lg p-4 border" }, /* @__PURE__ */ React.createElement("p", { className: "font-medium mb-1" }, "Popover"), /* @__PURE__ */ React.createElement("p", { className: "text-sm opacity-90" }, "Popover background with foreground text")), /* @__PURE__ */ React.createElement("div", { className: "bg-background text-foreground rounded-lg p-4 border" }, /* @__PURE__ */ React.createElement("p", { className: "font-medium mb-1" }, "Background"), /* @__PURE__ */ React.createElement("p", { className: "text-sm opacity-90" }, "Default background with foreground text")))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Buttons"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-4" }, /* @__PURE__ */ React.createElement(Button, null, "Default"), /* @__PURE__ */ React.createElement(Button, { variant: "secondary" }, "Secondary"), /* @__PURE__ */ React.createElement(Button, { variant: "destructive" }, "Destructive"), /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Outline"), /* @__PURE__ */ React.createElement(Button, { variant: "ghost" }, "Ghost"), /* @__PURE__ */ React.createElement(Button, { variant: "link" }, "Link"), /* @__PURE__ */ React.createElement(Button, { size: "sm" }, "Small"), /* @__PURE__ */ React.createElement(Button, { size: "lg" }, "Large"), /* @__PURE__ */ React.createElement(Button, { size: "icon" }, /* @__PURE__ */ React.createElement(Check, { className: "h-4 w-4" })))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Form Inputs"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6 space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "email" }, "Email"), /* @__PURE__ */ React.createElement(Input, { id: "email", type: "email", placeholder: "Email" })), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "message" }, "Message"), /* @__PURE__ */ React.createElement(
    Textarea,
    {
      id: "message",
      placeholder: "Type your message here."
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Select"), /* @__PURE__ */ React.createElement(Select, null, /* @__PURE__ */ React.createElement(SelectTrigger, null, /* @__PURE__ */ React.createElement(SelectValue, { placeholder: "Select a fruit" })), /* @__PURE__ */ React.createElement(SelectContent, null, /* @__PURE__ */ React.createElement(SelectItem, { value: "apple" }, "Apple"), /* @__PURE__ */ React.createElement(SelectItem, { value: "banana" }, "Banana"), /* @__PURE__ */ React.createElement(SelectItem, { value: "orange" }, "Orange")))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement(Checkbox, { id: "terms" }), /* @__PURE__ */ React.createElement(Label, { htmlFor: "terms" }, "Accept terms and conditions")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement(Switch, { id: "airplane-mode" }), /* @__PURE__ */ React.createElement(Label, { htmlFor: "airplane-mode" }, "Airplane Mode")), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Radio Group"), /* @__PURE__ */ React.createElement(RadioGroup, { defaultValue: "option-one" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement(RadioGroupItem, { value: "option-one", id: "option-one" }), /* @__PURE__ */ React.createElement(Label, { htmlFor: "option-one" }, "Option One")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement(RadioGroupItem, { value: "option-two", id: "option-two" }), /* @__PURE__ */ React.createElement(Label, { htmlFor: "option-two" }, "Option Two")))), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Slider"), /* @__PURE__ */ React.createElement(Slider, { defaultValue: [50], max: 100, step: 1 })), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Input OTP"), /* @__PURE__ */ React.createElement(InputOTP, { maxLength: 6 }, /* @__PURE__ */ React.createElement(InputOTPGroup, null, /* @__PURE__ */ React.createElement(InputOTPSlot, { index: 0 }), /* @__PURE__ */ React.createElement(InputOTPSlot, { index: 1 }), /* @__PURE__ */ React.createElement(InputOTPSlot, { index: 2 }), /* @__PURE__ */ React.createElement(InputOTPSlot, { index: 3 }), /* @__PURE__ */ React.createElement(InputOTPSlot, { index: 4 }), /* @__PURE__ */ React.createElement(InputOTPSlot, { index: 5 })))), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Date Time Picker"), /* @__PURE__ */ React.createElement(Popover, null, /* @__PURE__ */ React.createElement(PopoverTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      className: `w-full justify-start text-left font-normal ${!datePickerDate && "text-muted-foreground"}`
    },
    /* @__PURE__ */ React.createElement(CalendarIcon, { className: "mr-2 h-4 w-4" }),
    datePickerDate ? format(datePickerDate, "PPP HH:mm", { locale: zhCN }) : /* @__PURE__ */ React.createElement("span", null, "Select date and time")
  )), /* @__PURE__ */ React.createElement(PopoverContent, { className: "w-auto p-0", align: "start" }, /* @__PURE__ */ React.createElement("div", { className: "p-3 space-y-3" }, /* @__PURE__ */ React.createElement(
    Calendar,
    {
      mode: "single",
      selected: datePickerDate,
      onSelect: setDatePickerDate
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "border-t pt-3 space-y-2" }, /* @__PURE__ */ React.createElement(Label, { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Clock, { className: "h-4 w-4" }), "Time"), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(
    Input,
    {
      type: "time",
      value: datePickerDate ? format(datePickerDate, "HH:mm") : "00:00",
      onChange: (e) => {
        const [hours, minutes] = e.target.value.split(":");
        const newDate = datePickerDate ? new Date(datePickerDate) : /* @__PURE__ */ new Date();
        newDate.setHours(parseInt(hours));
        newDate.setMinutes(parseInt(minutes));
        setDatePickerDate(newDate);
      }
    }
  )))))), datePickerDate && /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground" }, "Selected:", " ", format(datePickerDate, "yyyy/MM/dd  HH:mm", {
    locale: zhCN
  }))), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Searchable Dropdown"), /* @__PURE__ */ React.createElement(Popover, { open: openCombobox, onOpenChange: setOpenCombobox }, /* @__PURE__ */ React.createElement(PopoverTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      role: "combobox",
      "aria-expanded": openCombobox,
      className: "w-full justify-between"
    },
    selectedFramework ? [
      { value: "react", label: "React" },
      { value: "vue", label: "Vue" },
      { value: "angular", label: "Angular" },
      { value: "svelte", label: "Svelte" },
      { value: "nextjs", label: "Next.js" },
      { value: "nuxt", label: "Nuxt" },
      { value: "remix", label: "Remix" }
    ].find((fw) => fw.value === selectedFramework)?.label : "Select framework...",
    /* @__PURE__ */ React.createElement(CalendarIcon, { className: "ml-2 h-4 w-4 shrink-0 opacity-50" })
  )), /* @__PURE__ */ React.createElement(PopoverContent, { className: "w-full p-0" }, /* @__PURE__ */ React.createElement(Command, null, /* @__PURE__ */ React.createElement(CommandInput, { placeholder: "Search frameworks..." }), /* @__PURE__ */ React.createElement(CommandList, null, /* @__PURE__ */ React.createElement(CommandEmpty, null, "No framework found"), /* @__PURE__ */ React.createElement(CommandGroup, null, [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "angular", label: "Angular" },
    { value: "svelte", label: "Svelte" },
    { value: "nextjs", label: "Next.js" },
    { value: "nuxt", label: "Nuxt" },
    { value: "remix", label: "Remix" }
  ].map((framework) => /* @__PURE__ */ React.createElement(
    CommandItem,
    {
      key: framework.value,
      value: framework.value,
      onSelect: (currentValue) => {
        setSelectedFramework(
          currentValue === selectedFramework ? "" : currentValue
        );
        setOpenCombobox(false);
      }
    },
    /* @__PURE__ */ React.createElement(
      Check,
      {
        className: `mr-2 h-4 w-4 ${selectedFramework === framework.value ? "opacity-100" : "opacity-0"}`
      }
    ),
    framework.label
  ))))))), selectedFramework && /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground" }, "Selected:", " ", [
    { value: "react", label: "React" },
    { value: "vue", label: "Vue" },
    { value: "angular", label: "Angular" },
    { value: "svelte", label: "Svelte" },
    { value: "nextjs", label: "Next.js" },
    { value: "nuxt", label: "Nuxt" },
    { value: "remix", label: "Remix" }
  ].find((fw) => fw.value === selectedFramework)?.label)), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "month", className: "text-sm font-medium" }, "Month"), /* @__PURE__ */ React.createElement(
    Select,
    {
      value: selectedMonth,
      onValueChange: setSelectedMonth
    },
    /* @__PURE__ */ React.createElement(SelectTrigger, { id: "month" }, /* @__PURE__ */ React.createElement(SelectValue, { placeholder: "MM" })),
    /* @__PURE__ */ React.createElement(SelectContent, null, Array.from({ length: 12 }, (_, i) => i + 1).map(
      (month) => /* @__PURE__ */ React.createElement(
        SelectItem,
        {
          key: month,
          value: month.toString().padStart(2, "0")
        },
        month.toString().padStart(2, "0")
      )
    ))
  )), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "year", className: "text-sm font-medium" }, "Year"), /* @__PURE__ */ React.createElement(
    Select,
    {
      value: selectedYear,
      onValueChange: setSelectedYear
    },
    /* @__PURE__ */ React.createElement(SelectTrigger, { id: "year" }, /* @__PURE__ */ React.createElement(SelectValue, { placeholder: "YYYY" })),
    /* @__PURE__ */ React.createElement(SelectContent, null, Array.from(
      { length: 10 },
      (_, i) => (/* @__PURE__ */ new Date()).getFullYear() - 5 + i
    ).map((year) => /* @__PURE__ */ React.createElement(SelectItem, { key: year, value: year.toString() }, year)))
  ))), selectedMonth && selectedYear && /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground" }, "Selected: ", selectedYear, "/", selectedMonth, "/"))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Data Display"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6 space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Badges"), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, /* @__PURE__ */ React.createElement(Badge, null, "Default"), /* @__PURE__ */ React.createElement(Badge, { variant: "secondary" }, "Secondary"), /* @__PURE__ */ React.createElement(Badge, { variant: "destructive" }, "Destructive"), /* @__PURE__ */ React.createElement(Badge, { variant: "outline" }, "Outline"))), /* @__PURE__ */ React.createElement(Separator, null), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Avatar"), /* @__PURE__ */ React.createElement("div", { className: "flex gap-4" }, /* @__PURE__ */ React.createElement(Avatar, null, /* @__PURE__ */ React.createElement(AvatarImage, { src: "https://github.com/shadcn.png" }), /* @__PURE__ */ React.createElement(AvatarFallback, null, "CN")), /* @__PURE__ */ React.createElement(Avatar, null, /* @__PURE__ */ React.createElement(AvatarFallback, null, "AB")))), /* @__PURE__ */ React.createElement(Separator, null), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Progress"), /* @__PURE__ */ React.createElement(Progress, { value: progress }), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(
    Button,
    {
      size: "sm",
      onClick: () => setProgress(Math.max(0, progress - 10))
    },
    "-10"
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      size: "sm",
      onClick: () => setProgress(Math.min(100, progress + 10))
    },
    "+10"
  ))), /* @__PURE__ */ React.createElement(Separator, null), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Skeleton"), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Skeleton, { className: "h-4 w-full" }), /* @__PURE__ */ React.createElement(Skeleton, { className: "h-4 w-3/4" }), /* @__PURE__ */ React.createElement(Skeleton, { className: "h-4 w-1/2" }))), /* @__PURE__ */ React.createElement(Separator, null), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Pagination"), /* @__PURE__ */ React.createElement(Pagination, null, /* @__PURE__ */ React.createElement(PaginationContent, null, /* @__PURE__ */ React.createElement(PaginationItem, null, /* @__PURE__ */ React.createElement(
    PaginationPrevious,
    {
      href: "#",
      onClick: (e) => {
        e.preventDefault();
        setCurrentPage(Math.max(1, currentPage - 1));
      }
    }
  )), [1, 2, 3, 4, 5].map((page) => /* @__PURE__ */ React.createElement(PaginationItem, { key: page }, /* @__PURE__ */ React.createElement(
    PaginationLink,
    {
      href: "#",
      isActive: currentPage === page,
      onClick: (e) => {
        e.preventDefault();
        setCurrentPage(page);
      }
    },
    page
  ))), /* @__PURE__ */ React.createElement(PaginationItem, null, /* @__PURE__ */ React.createElement(
    PaginationNext,
    {
      href: "#",
      onClick: (e) => {
        e.preventDefault();
        setCurrentPage(Math.min(5, currentPage + 1));
      }
    }
  )))), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground text-center" }, "Current page: ", currentPage)), /* @__PURE__ */ React.createElement(Separator, null), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Table"), /* @__PURE__ */ React.createElement(Table, null, /* @__PURE__ */ React.createElement(TableCaption, null, "A list of your recent invoices."), /* @__PURE__ */ React.createElement(TableHeader, null, /* @__PURE__ */ React.createElement(TableRow, null, /* @__PURE__ */ React.createElement(TableHead, { className: "w-[100px]" }, "Invoice"), /* @__PURE__ */ React.createElement(TableHead, null, "Status"), /* @__PURE__ */ React.createElement(TableHead, null, "Method"), /* @__PURE__ */ React.createElement(TableHead, { className: "text-right" }, "Amount"))), /* @__PURE__ */ React.createElement(TableBody, null, /* @__PURE__ */ React.createElement(TableRow, null, /* @__PURE__ */ React.createElement(TableCell, { className: "font-medium" }, "INV001"), /* @__PURE__ */ React.createElement(TableCell, null, "Paid"), /* @__PURE__ */ React.createElement(TableCell, null, "Credit Card"), /* @__PURE__ */ React.createElement(TableCell, { className: "text-right" }, "$250.00")), /* @__PURE__ */ React.createElement(TableRow, null, /* @__PURE__ */ React.createElement(TableCell, { className: "font-medium" }, "INV002"), /* @__PURE__ */ React.createElement(TableCell, null, "Pending"), /* @__PURE__ */ React.createElement(TableCell, null, "PayPal"), /* @__PURE__ */ React.createElement(TableCell, { className: "text-right" }, "$150.00")), /* @__PURE__ */ React.createElement(TableRow, null, /* @__PURE__ */ React.createElement(TableCell, { className: "font-medium" }, "INV003"), /* @__PURE__ */ React.createElement(TableCell, null, "Unpaid"), /* @__PURE__ */ React.createElement(TableCell, null, "Bank Transfer"), /* @__PURE__ */ React.createElement(TableCell, { className: "text-right" }, "$350.00"))))), /* @__PURE__ */ React.createElement(Separator, null), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Menubar"), /* @__PURE__ */ React.createElement(Menubar, null, /* @__PURE__ */ React.createElement(MenubarMenu, null, /* @__PURE__ */ React.createElement(MenubarTrigger, null, "File"), /* @__PURE__ */ React.createElement(MenubarContent, null, /* @__PURE__ */ React.createElement(MenubarItem, null, "New Tab"), /* @__PURE__ */ React.createElement(MenubarItem, null, "New Window"), /* @__PURE__ */ React.createElement(MenubarSeparator, null), /* @__PURE__ */ React.createElement(MenubarItem, null, "Share"), /* @__PURE__ */ React.createElement(MenubarSeparator, null), /* @__PURE__ */ React.createElement(MenubarItem, null, "Print"))), /* @__PURE__ */ React.createElement(MenubarMenu, null, /* @__PURE__ */ React.createElement(MenubarTrigger, null, "Edit"), /* @__PURE__ */ React.createElement(MenubarContent, null, /* @__PURE__ */ React.createElement(MenubarItem, null, "Undo"), /* @__PURE__ */ React.createElement(MenubarItem, null, "Redo"))), /* @__PURE__ */ React.createElement(MenubarMenu, null, /* @__PURE__ */ React.createElement(MenubarTrigger, null, "View"), /* @__PURE__ */ React.createElement(MenubarContent, null, /* @__PURE__ */ React.createElement(MenubarItem, null, "Reload"), /* @__PURE__ */ React.createElement(MenubarItem, null, "Force Reload"))))), /* @__PURE__ */ React.createElement(Separator, null), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Breadcrumb"), /* @__PURE__ */ React.createElement(Breadcrumb, null, /* @__PURE__ */ React.createElement(BreadcrumbList, null, /* @__PURE__ */ React.createElement(BreadcrumbItem, null, /* @__PURE__ */ React.createElement(BreadcrumbLink, { href: "/" }, "Home")), /* @__PURE__ */ React.createElement(BreadcrumbSeparator, null), /* @__PURE__ */ React.createElement(BreadcrumbItem, null, /* @__PURE__ */ React.createElement(BreadcrumbLink, { href: "/components" }, "Components")), /* @__PURE__ */ React.createElement(BreadcrumbSeparator, null), /* @__PURE__ */ React.createElement(BreadcrumbItem, null, /* @__PURE__ */ React.createElement(BreadcrumbPage, null, "Breadcrumb")))))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Alerts"), /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement(Alert, null, /* @__PURE__ */ React.createElement(AlertCircle, { className: "h-4 w-4" }), /* @__PURE__ */ React.createElement(AlertTitle, null, "Heads up!"), /* @__PURE__ */ React.createElement(AlertDescription, null, "You can add components to your app using the cli.")), /* @__PURE__ */ React.createElement(Alert, { variant: "destructive" }, /* @__PURE__ */ React.createElement(X, { className: "h-4 w-4" }), /* @__PURE__ */ React.createElement(AlertTitle, null, "Error"), /* @__PURE__ */ React.createElement(AlertDescription, null, "Your session has expired. Please log in again.")))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Tabs"), /* @__PURE__ */ React.createElement(Tabs, { defaultValue: "account", className: "w-full" }, /* @__PURE__ */ React.createElement(TabsList, { className: "grid w-full grid-cols-3" }, /* @__PURE__ */ React.createElement(TabsTrigger, { value: "account" }, "Account"), /* @__PURE__ */ React.createElement(TabsTrigger, { value: "password" }, "Password"), /* @__PURE__ */ React.createElement(TabsTrigger, { value: "settings" }, "Settings")), /* @__PURE__ */ React.createElement(TabsContent, { value: "account" }, /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Account"), /* @__PURE__ */ React.createElement(CardDescription, null, "Make changes to your account here.")), /* @__PURE__ */ React.createElement(CardContent, { className: "space-y-2" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-1" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "name" }, "Name"), /* @__PURE__ */ React.createElement(Input, { id: "name", defaultValue: "Pedro Duarte" }))), /* @__PURE__ */ React.createElement(CardFooter, null, /* @__PURE__ */ React.createElement(Button, null, "Save changes")))), /* @__PURE__ */ React.createElement(TabsContent, { value: "password" }, /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Password"), /* @__PURE__ */ React.createElement(CardDescription, null, "Change your password here.")), /* @__PURE__ */ React.createElement(CardContent, { className: "space-y-2" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-1" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "current" }, "Current password"), /* @__PURE__ */ React.createElement(Input, { id: "current", type: "password" })), /* @__PURE__ */ React.createElement("div", { className: "space-y-1" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "new" }, "New password"), /* @__PURE__ */ React.createElement(Input, { id: "new", type: "password" }))), /* @__PURE__ */ React.createElement(CardFooter, null, /* @__PURE__ */ React.createElement(Button, null, "Save password")))), /* @__PURE__ */ React.createElement(TabsContent, { value: "settings" }, /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Settings"), /* @__PURE__ */ React.createElement(CardDescription, null, "Manage your settings here.")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground" }, "Settings content goes here.")))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Accordion"), /* @__PURE__ */ React.createElement(Accordion, { type: "single", collapsible: true, className: "w-full" }, /* @__PURE__ */ React.createElement(AccordionItem, { value: "item-1" }, /* @__PURE__ */ React.createElement(AccordionTrigger, null, "Is it accessible?"), /* @__PURE__ */ React.createElement(AccordionContent, null, "Yes. It adheres to the WAI-ARIA design pattern.")), /* @__PURE__ */ React.createElement(AccordionItem, { value: "item-2" }, /* @__PURE__ */ React.createElement(AccordionTrigger, null, "Is it styled?"), /* @__PURE__ */ React.createElement(AccordionContent, null, "Yes. It comes with default styles that matches the other components' aesthetic.")), /* @__PURE__ */ React.createElement(AccordionItem, { value: "item-3" }, /* @__PURE__ */ React.createElement(AccordionTrigger, null, "Is it animated?"), /* @__PURE__ */ React.createElement(AccordionContent, null, "Yes. It's animated by default, but you can disable it if you prefer.")))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Collapsible"), /* @__PURE__ */ React.createElement(Collapsible, null, /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CollapsibleTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "ghost", className: "w-full justify-between" }, /* @__PURE__ */ React.createElement(CardTitle, null, "@peduarte starred 3 repositories")))), /* @__PURE__ */ React.createElement(CollapsibleContent, null, /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement("div", { className: "rounded-md border px-4 py-3 font-mono text-sm" }, "@radix-ui/primitives"), /* @__PURE__ */ React.createElement("div", { className: "rounded-md border px-4 py-3 font-mono text-sm" }, "@radix-ui/colors"), /* @__PURE__ */ React.createElement("div", { className: "rounded-md border px-4 py-3 font-mono text-sm" }, "@stitches/react"))))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Overlays"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-4" }, /* @__PURE__ */ React.createElement(Dialog, { open: dialogOpen, onOpenChange: setDialogOpen }, /* @__PURE__ */ React.createElement(DialogTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Open Dialog")), /* @__PURE__ */ React.createElement(DialogContent, null, /* @__PURE__ */ React.createElement(DialogHeader, null, /* @__PURE__ */ React.createElement(DialogTitle, null, "Test Input"), /* @__PURE__ */ React.createElement(DialogDescription, null, "Enter some text below. Press Enter to submit (IME composition supported).")), /* @__PURE__ */ React.createElement("div", { className: "space-y-4 py-4" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, { htmlFor: "dialog-input" }, "Input"), /* @__PURE__ */ React.createElement(
    Input,
    {
      id: "dialog-input",
      placeholder: "Type something...",
      value: dialogInput,
      onChange: (e) => setDialogInput(e.target.value),
      onKeyDown: handleDialogKeyDown,
      autoFocus: true
    }
  ))), /* @__PURE__ */ React.createElement("div", { className: "flex justify-end gap-2" }, /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      onClick: () => setDialogOpen(false)
    },
    "Cancel"
  ), /* @__PURE__ */ React.createElement(Button, { onClick: handleDialogSubmit }, "Submit")))), /* @__PURE__ */ React.createElement(Sheet, null, /* @__PURE__ */ React.createElement(SheetTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Open Sheet")), /* @__PURE__ */ React.createElement(SheetContent, null, /* @__PURE__ */ React.createElement(SheetHeader, null, /* @__PURE__ */ React.createElement(SheetTitle, null, "Edit profile"), /* @__PURE__ */ React.createElement(SheetDescription, null, "Make changes to your profile here. Click save when you're done.")))), /* @__PURE__ */ React.createElement(Drawer, null, /* @__PURE__ */ React.createElement(DrawerTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Open Drawer")), /* @__PURE__ */ React.createElement(DrawerContent, null, /* @__PURE__ */ React.createElement(DrawerHeader, null, /* @__PURE__ */ React.createElement(DrawerTitle, null, "Are you absolutely sure?"), /* @__PURE__ */ React.createElement(DrawerDescription, null, "This action cannot be undone.")), /* @__PURE__ */ React.createElement(DrawerFooter, null, /* @__PURE__ */ React.createElement(Button, null, "Submit"), /* @__PURE__ */ React.createElement(DrawerClose, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Cancel"))))), /* @__PURE__ */ React.createElement(Popover, null, /* @__PURE__ */ React.createElement(PopoverTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Open Popover")), /* @__PURE__ */ React.createElement(PopoverContent, null, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement("h4", { className: "font-medium leading-none" }, "Dimensions"), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground" }, "Set the dimensions for the layer.")))), /* @__PURE__ */ React.createElement(Tooltip, null, /* @__PURE__ */ React.createElement(TooltipTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Hover me")), /* @__PURE__ */ React.createElement(TooltipContent, null, /* @__PURE__ */ React.createElement("p", null, "Add to library"))))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Menus"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-4" }, /* @__PURE__ */ React.createElement(DropdownMenu, null, /* @__PURE__ */ React.createElement(DropdownMenuTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Dropdown Menu")), /* @__PURE__ */ React.createElement(DropdownMenuContent, null, /* @__PURE__ */ React.createElement(DropdownMenuLabel, null, "My Account"), /* @__PURE__ */ React.createElement(DropdownMenuSeparator, null), /* @__PURE__ */ React.createElement(DropdownMenuItem, null, "Profile"), /* @__PURE__ */ React.createElement(DropdownMenuItem, null, "Billing"), /* @__PURE__ */ React.createElement(DropdownMenuItem, null, "Team"), /* @__PURE__ */ React.createElement(DropdownMenuItem, null, "Subscription"))), /* @__PURE__ */ React.createElement(ContextMenu, null, /* @__PURE__ */ React.createElement(ContextMenuTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Right Click Me")), /* @__PURE__ */ React.createElement(ContextMenuContent, null, /* @__PURE__ */ React.createElement(ContextMenuItem, null, "Profile"), /* @__PURE__ */ React.createElement(ContextMenuItem, null, "Billing"), /* @__PURE__ */ React.createElement(ContextMenuItem, null, "Team"), /* @__PURE__ */ React.createElement(ContextMenuItem, null, "Subscription"))), /* @__PURE__ */ React.createElement(HoverCard, null, /* @__PURE__ */ React.createElement(HoverCardTrigger, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, "Hover Card")), /* @__PURE__ */ React.createElement(HoverCardContent, null, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement("h4", { className: "text-sm font-semibold" }, "@nextjs"), /* @__PURE__ */ React.createElement("p", { className: "text-sm" }, "The React Framework \u2013 created and maintained by @vercel.")))))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Calendar"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6 flex justify-center" }, /* @__PURE__ */ React.createElement(
    Calendar,
    {
      mode: "single",
      selected: date,
      onSelect: setDate,
      className: "rounded-md border"
    }
  )))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Carousel"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6" }, /* @__PURE__ */ React.createElement(Carousel, { className: "w-full max-w-xs mx-auto" }, /* @__PURE__ */ React.createElement(CarouselContent, null, Array.from({ length: 5 }).map((_, index) => /* @__PURE__ */ React.createElement(CarouselItem, { key: index }, /* @__PURE__ */ React.createElement("div", { className: "p-1" }, /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "flex aspect-square items-center justify-center p-6" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl font-semibold" }, index + 1))))))), /* @__PURE__ */ React.createElement(CarouselPrevious, null), /* @__PURE__ */ React.createElement(CarouselNext, null))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Toggle"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6 space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Toggle"), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(Toggle, { "aria-label": "Toggle italic" }, /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "B")), /* @__PURE__ */ React.createElement(Toggle, { "aria-label": "Toggle italic" }, /* @__PURE__ */ React.createElement("span", { className: "italic" }, "I")), /* @__PURE__ */ React.createElement(Toggle, { "aria-label": "Toggle underline" }, /* @__PURE__ */ React.createElement("span", { className: "underline" }, "U")))), /* @__PURE__ */ React.createElement(Separator, null), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Toggle Group"), /* @__PURE__ */ React.createElement(ToggleGroup, { type: "multiple" }, /* @__PURE__ */ React.createElement(ToggleGroupItem, { value: "bold", "aria-label": "Toggle bold" }, /* @__PURE__ */ React.createElement("span", { className: "font-bold" }, "B")), /* @__PURE__ */ React.createElement(ToggleGroupItem, { value: "italic", "aria-label": "Toggle italic" }, /* @__PURE__ */ React.createElement("span", { className: "italic" }, "I")), /* @__PURE__ */ React.createElement(
    ToggleGroupItem,
    {
      value: "underline",
      "aria-label": "Toggle underline"
    },
    /* @__PURE__ */ React.createElement("span", { className: "underline" }, "U")
  )))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Layout Components"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6 space-y-6" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Aspect Ratio (16/9)"), /* @__PURE__ */ React.createElement(AspectRatio, { ratio: 16 / 9, className: "bg-muted" }, /* @__PURE__ */ React.createElement("div", { className: "flex h-full items-center justify-center" }, /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, "16:9 Aspect Ratio")))), /* @__PURE__ */ React.createElement(Separator, null), /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Scroll Area"), /* @__PURE__ */ React.createElement(ScrollArea, { className: "h-[200px] w-full rounded-md border overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "p-4" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, Array.from({ length: 20 }).map((_, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "text-sm" }, "Item ", i + 1, ": This is a scrollable content area"))))))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Resizable Panels"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6" }, /* @__PURE__ */ React.createElement(
    ResizablePanelGroup,
    {
      direction: "horizontal",
      className: "min-h-[200px] rounded-lg border"
    },
    /* @__PURE__ */ React.createElement(ResizablePanel, { defaultSize: 50 }, /* @__PURE__ */ React.createElement("div", { className: "flex h-full items-center justify-center p-6" }, /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, "Panel One"))),
    /* @__PURE__ */ React.createElement(ResizableHandle, null),
    /* @__PURE__ */ React.createElement(ResizablePanel, { defaultSize: 50 }, /* @__PURE__ */ React.createElement("div", { className: "flex h-full items-center justify-center p-6" }, /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, "Panel Two")))
  )))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "Toast"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6 space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-2" }, /* @__PURE__ */ React.createElement(Label, null, "Sonner Toast"), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      onClick: () => {
        sonnerToast.success("Operation successful", {
          description: "Your changes have been saved"
        });
      }
    },
    "Success"
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      onClick: () => {
        sonnerToast.error("Operation failed", {
          description: "Cannot complete operation, please try again"
        });
      }
    },
    "Error"
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      onClick: () => {
        sonnerToast.info("Information", {
          description: "This is an information message"
        });
      }
    },
    "Info"
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      onClick: () => {
        sonnerToast.warning("Warning", {
          description: "Please note the impact of this operation"
        });
      }
    },
    "Warning"
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      onClick: () => {
        sonnerToast.loading("Loading", {
          description: "Please wait"
        });
      }
    },
    "Loading"
  ), /* @__PURE__ */ React.createElement(
    Button,
    {
      variant: "outline",
      onClick: () => {
        const promise = new Promise(
          (resolve) => setTimeout(resolve, 2e3)
        );
        sonnerToast.promise(promise, {
          loading: "Processing...",
          success: "Processing complete!",
          error: "Processing failed"
        });
      }
    },
    "Promise"
  )))))), /* @__PURE__ */ React.createElement("section", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-2xl font-semibold" }, "AI ChatBox"), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardContent, { className: "pt-6" }, /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "text-sm text-muted-foreground" }, /* @__PURE__ */ React.createElement("p", null, "A ready-to-use chat interface component that integrates with the LLM system. Features markdown rendering, auto-scrolling, and loading states."), /* @__PURE__ */ React.createElement("p", { className: "mt-2" }, "This is a demo with simulated responses. In a real app, you'd connect it to a tRPC mutation.")), /* @__PURE__ */ React.createElement(
    AIChatBox,
    {
      messages: chatMessages,
      onSendMessage: handleChatSend,
      isLoading: isChatLoading,
      placeholder: "Try sending a message...",
      height: "500px",
      emptyStateMessage: "How can I help you today?",
      suggestedPrompts: [
        "What is React?",
        "Explain TypeScript",
        "How to use tRPC?",
        "Best practices for web development"
      ]
    }
  ))))))), /* @__PURE__ */ React.createElement("footer", { className: "border-t py-6 mt-12" }, /* @__PURE__ */ React.createElement("div", { className: "container text-center text-sm text-muted-foreground" }, /* @__PURE__ */ React.createElement("p", null, "Shadcn/ui Component Showcase"))));
}
export {
  ComponentsShowcase as default
};
