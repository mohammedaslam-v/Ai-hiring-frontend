import React, { useId, useState } from 'react';
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ChevronDown, Check, Search } from "lucide-react";

interface Option {
  value: string;
  label: string;
}

interface MultiSelectFilterProps {
  options: readonly Option[];
  selectedValues: string[];
  onValuesChange: (values: string[]) => void;
  placeholder: string;
  className?: string;
  activeColor?: string;
  /** Show a search box above the options (useful for long lists such as interviewer names) */
  searchable?: boolean;
  searchPlaceholder?: string;
}

export const MultiSelectFilter: React.FC<MultiSelectFilterProps> = ({
  options,
  selectedValues,
  onValuesChange,
  placeholder,
  className,
  activeColor = "blue",
  searchable = false,
  searchPlaceholder = "Search..."
}) => {
  const idPrefix = useId();
  const [searchTerm, setSearchTerm] = useState('');

  const selectableOptions = options.filter(o => o.value !== 'all');
  // Case-insensitive: every typed word must appear in the label, so "pri sharma" finds "Priya Sharma"
  const searchWords = searchTerm.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visibleOptions = searchable && searchWords.length > 0
    ? selectableOptions.filter(o => {
        const label = o.label.toLowerCase();
        return searchWords.every(word => label.includes(word));
      })
    : selectableOptions;

  const toggleOption = (value: string) => {
    if (selectedValues.includes(value)) {
      onValuesChange(selectedValues.filter(v => v !== value));
    } else {
      onValuesChange([...selectedValues, value]);
    }
  };

  const getDisplayText = () => {
    if (selectedValues.length === 0) return placeholder;
    if (selectedValues.length === 1) {
      return options.find(o => o.value === selectedValues[0])?.label || placeholder;
    }
    return `${selectedValues.length} selected`;
  };

  const isActive = selectedValues.length > 0;
  
  const colorClasses = {
    blue: "focus:border-blue-400 focus:ring-blue-400/20",
    emerald: "focus:border-emerald-400 focus:ring-emerald-400/20",
  };

  return (
    // Clear the search text whenever the dropdown closes, so it opens fresh next time
    <Popover onOpenChange={(open) => { if (!open) setSearchTerm(''); }}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className={cn(
            "h-9 w-full justify-between bg-white border-gray-200 font-normal hover:bg-gray-50",
            isActive && "border-opacity-100 ring-1",
            isActive && activeColor === "blue" && "border-blue-400 ring-blue-400/20",
            isActive && activeColor === "emerald" && "border-emerald-400 ring-emerald-400/20",
            className
          )}
        >
          <span className="truncate">{getDisplayText()}</span>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0" align="start">
        {searchable && (
          <div className="border-b p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-8 pl-7 text-sm"
              />
            </div>
          </div>
        )}
        <div className="p-2 space-y-1 max-h-[300px] overflow-y-auto">
          {selectableOptions.length === 0 && (
            <p className="p-1.5 text-sm text-gray-500">No options</p>
          )}
          {selectableOptions.length > 0 && visibleOptions.length === 0 && (
            <p className="p-1.5 text-sm text-gray-500">No matches for "{searchTerm.trim()}"</p>
          )}
          {visibleOptions.map((option, index) => (
            <div
              key={option.value}
              className="flex items-center space-x-2 p-1.5 rounded-md hover:bg-gray-100 cursor-pointer"
              onClick={() => toggleOption(option.value)}
            >
              {(() => {
                // Use the index, not the value: values such as interviewer names can contain spaces,
                // which would break the id reference in aria-labelledby
                const checkboxId = `${idPrefix}-${index}`;
                const labelId = `${checkboxId}-label`;
                return (
                  <>
                    <Checkbox
                      id={checkboxId}
                      checked={selectedValues.includes(option.value)}
                      aria-labelledby={labelId}
                      onCheckedChange={() => toggleOption(option.value)}
                      onClick={(event) => event.stopPropagation()}
                    />
                    <span
                      id={labelId}
                      className="flex-grow cursor-pointer text-sm font-normal"
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleOption(option.value);
                      }}
                    >
                      {option.label}
                    </span>
                  </>
                );
              })()}
              {selectedValues.includes(option.value) && (
                <Check className="h-4 w-4 text-blue-500" />
              )}
            </div>
          ))}
        </div>
        {isActive && (
          <div className="border-t p-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full h-8 text-xs text-blue-600 hover:text-blue-800"
              onClick={() => onValuesChange([])}
            >
              Clear selections
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};
