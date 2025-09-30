'use client';

import { useState, useMemo } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { HarvestCard } from '@/components/harvest-card';
import { harvests as allHarvests } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Harvest } from '@/lib/types';

export default function MarketPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [filterCrop, setFilterCrop] = useState('');

  const filteredAndSortedHarvests = useMemo(() => {
    let harvests: Harvest[] = [...allHarvests];

    // Filter by search term (name, location, crop type)
    if (searchTerm) {
      harvests = harvests.filter(
        (harvest) =>
          harvest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          harvest.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          harvest.cropType.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by crop type
    if (filterCrop) {
      harvests = harvests.filter(
        (harvest) => harvest.cropType === filterCrop
      );
    }

    // Sort by risk index
    if (sortBy === 'risk-low') {
      harvests.sort((a, b) => a.riskIndex - b.riskIndex);
    } else if (sortBy === 'risk-high') {
      harvests.sort((a, b) => b.riskIndex - a.riskIndex);
    }

    return harvests;
  }, [searchTerm, sortBy, filterCrop]);

  const resetFilters = () => {
    setSearchTerm('');
    setSortBy('');
    setFilterCrop('');
  };
  
  const uniqueCropTypes = [...new Set(allHarvests.map(h => h.cropType))];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-4xl font-bold tracking-tight">
          Harvest Marketplace
        </h1>
        <p className="text-muted-foreground">
          Discover and fund agricultural projects from around the world.
        </p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by crop, location..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Sort by Risk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="risk-low">Risk: Low to High</SelectItem>
              <SelectItem value="risk-high">Risk: High to Low</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterCrop} onValueChange={setFilterCrop}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Crop" />
            </SelectTrigger>
            <SelectContent>
                {uniqueCropTypes.map(crop => (
                    <SelectItem key={crop} value={crop}>{crop}</SelectItem>
                ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" className="hidden md:inline-flex" onClick={resetFilters}>
            Reset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        {filteredAndSortedHarvests.map((harvest) => (
          <HarvestCard key={harvest.id} harvest={harvest} />
        ))}
      </div>
       {filteredAndSortedHarvests.length === 0 && (
         <div className="text-center py-12 text-muted-foreground col-span-full border-2 border-dashed rounded-lg">
            <p>No harvests match your criteria.</p>
            <p className="text-sm">Try adjusting your filters.</p>
         </div>
       )}
    </div>
  );
}
