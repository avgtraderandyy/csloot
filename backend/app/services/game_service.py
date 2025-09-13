import random
from typing import Dict, List, Tuple
from dataclasses import dataclass

@dataclass
class GameTier:
    name: str
    multiplier: float
    probability: float
    color: str

class GameService:
    def __init__(self):
        # Military/CS:GO themed tiers with exact probabilities
        self.tiers = [
            GameTier("legendary", 50.0, 0.001, "from-yellow-400 to-orange-600"),  # Legendary weapons
            GameTier("epic", 15.0, 0.010, "from-purple-500 to-purple-700"),      # Epic weapons
            GameTier("rare", 4.0, 0.060, "from-blue-500 to-blue-700"),           # Rare weapons
            GameTier("uncommon", 1.5, 0.160, "from-green-500 to-green-700"),     # Uncommon weapons
            GameTier("common", 1.0, 0.120, "from-gray-400 to-gray-600"),         # Common weapons
            GameTier("miss", 0.0, 0.649, "from-red-900 to-red-800"),             # Miss/No hit
        ]
        
        # CS:GO weapon names for each tier
        self.weapons = {
            "legendary": ["AWP Dragon Lore", "AK-47 Fire Serpent", "M4A4 Howl", "Knife Karambit", "AWP Medusa"],
            "epic": ["AK-47 Redline", "M4A1-S Hyper Beast", "AWP Asiimov", "Glock-18 Water Elemental", "USP-S Kill Confirmed"],
            "rare": ["AK-47 Vulcan", "M4A4 X-Ray", "AWP Redline", "Glock-18 Steel Disruption", "USP-S Orion"],
            "uncommon": ["AK-47 Blue Laminate", "M4A1-S Guardian", "AWP Worm God", "Glock-18 Bunsen Burner", "USP-S Stainless"],
            "common": ["AK-47 Safari Mesh", "M4A4 Faded Zebra", "AWP Safari Mesh", "Glock-18 Sand Dune", "USP-S Forest Leaves"],
            "miss": ["Shot Missed", "No Hit", "Target Missed", "Shot Failed", "No Damage"]
        }
        
        # Verify probabilities sum to 1.0
        total_prob = sum(tier.probability for tier in self.tiers)
        if abs(total_prob - 1.0) > 0.001:
            raise ValueError(f"Tier probabilities sum to {total_prob}, should be 1.0")

    def generate_grid(self) -> List[Dict]:
        """Generate a 4x4 grid with random weapon names based on tier probabilities"""
        grid = []
        for i in range(16):
            tier = self._get_random_tier()
            weapon_name = random.choice(self.weapons[tier.name])
            grid.append({
                "id": i,
                "value": weapon_name,
                "tier": tier.name,
                "multiplier": tier.multiplier,
                "color": tier.color,
                "weapon_type": self._get_weapon_type(weapon_name)
            })
        return grid

    def spin(self, spin_cost: float) -> Dict:
        """Execute a game spin and return the result"""
        # Generate new grid
        grid = self.generate_grid()
        
        # Determine winning tier
        winning_tier = self._get_random_tier()
        
        # Find all grid spots with the winning tier
        winning_spots = [
            {"index": i, "spot": spot} 
            for i, spot in enumerate(grid) 
            if spot["tier"] == winning_tier.name
        ]
        
        # Randomly select one of the winning spots
        if winning_spots:
            winning_spot = random.choice(winning_spots)
        else:
            # Fallback - if no spots match the winning tier, pick a random spot and update it
            winning_spot_index = random.randint(0, 15)
            winning_spot = {"index": winning_spot_index, "spot": grid[winning_spot_index]}
            
            # Update the selected spot to match the winning tier
            grid[winning_spot_index]["tier"] = winning_tier.name
            grid[winning_spot_index]["multiplier"] = winning_tier.multiplier
            grid[winning_spot_index]["color"] = winning_tier.color
            grid[winning_spot_index]["value"] = random.choice(self.weapons[winning_tier.name])
            grid[winning_spot_index]["weapon_type"] = self._get_weapon_type(grid[winning_spot_index]["value"])
        
        # Don't overwrite the winning spot - it already has the correct tier and weapon!
        # The winning spot was either:
        # 1. Found from existing grid spots that already match the winning tier, OR
        # 2. Updated in the fallback case above
        
        # Calculate winnings
        winnings = winning_tier.multiplier * spin_cost
        
        return {
            "grid": grid,
            "winning_spot": winning_spot["index"],
            "winning_tier": {
                "name": winning_tier.name,
                "multiplier": winning_tier.multiplier,
                "color": winning_tier.color
            },
            "winnings": winnings,
            "spin_cost": spin_cost
        }

    def _get_weapon_type(self, weapon_name: str) -> str:
        """Determine weapon type from weapon name"""
        if "AWP" in weapon_name:
            return "Sniper"
        elif "AK-47" in weapon_name:
            return "Rifle"
        elif "M4A" in weapon_name:
            return "Rifle"
        elif "Glock" in weapon_name:
            return "Pistol"
        elif "USP" in weapon_name:
            return "Pistol"
        elif "Knife" in weapon_name:
            return "Melee"
        else:
            return "Other"

    def _get_random_tier(self) -> GameTier:
        """Get a random tier based on probabilities"""
        random_value = random.random()
        cumulative_probability = 0.0
        
        for tier in self.tiers:
            cumulative_probability += tier.probability
            if random_value <= cumulative_probability:
                return tier
        
        # Fallback to miss tier (should never reach here)
        return self.tiers[-1]

    def get_tier_info(self) -> List[Dict]:
        """Get information about all tiers for display"""
        return [
            {
                "name": tier.name,
                "multiplier": tier.multiplier,
                "probability": tier.probability,
                "percentage": tier.probability * 100,
                "color": tier.color
            }
            for tier in self.tiers
        ]

    def validate_odds(self) -> Dict:
        """Validate that the odds are correctly implemented"""
        # Run many simulations to verify actual probabilities
        simulations = 100000
        tier_counts = {tier.name: 0 for tier in self.tiers}
        
        for _ in range(simulations):
            tier = self._get_random_tier()
            tier_counts[tier.name] += 1
        
        actual_probabilities = {
            name: count / simulations 
            for name, count in tier_counts.items()
        }
        
        expected_probabilities = {
            tier.name: tier.probability 
            for tier in self.tiers
        }
        
        return {
            "simulations": simulations,
            "expected": expected_probabilities,
            "actual": actual_probabilities,
            "differences": {
                name: actual_probabilities[name] - expected_probabilities[name]
                for name in expected_probabilities.keys()
            }
        }
